import Ocr from '@gutenye/ocr-browser';
import {
  buildScenePayload,
  computeHistogramDelta,
  computeLaplacianVariance,
  type VisionDetectionItem,
  type VisionScenePayload,
  type VisionTimelineEvent,
} from '../utils/visionLogic';

let ocrInstancePromise: Promise<Ocr> | null = null;
let workerInstance: Worker | null = null;

function isLowMemoryDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return typeof mem === 'number' && mem < 4;
}

async function getOcr(): Promise<Ocr> {
  if (!ocrInstancePromise) {
    ocrInstancePromise = Ocr.create();
  }
  return ocrInstancePromise;
}

function getVisionWorker(): Worker {
  if (!workerInstance) {
    workerInstance = new Worker(new URL('../workers/visionWorker.ts', import.meta.url), {
      type: 'module',
    });
  }
  return workerInstance;
}

function runFlorenceInWorker(
  imageDataUrl: string,
  timeoutMs = 45000
): Promise<{ caption: string; detections: VisionDetectionItem[] }> {
  return new Promise((resolve, reject) => {
    const worker = getVisionWorker();
    const requestId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const timer = window.setTimeout(() => {
      worker.removeEventListener('message', onMessage);
      reject(new Error('Florence-2 analysis timed out'));
    }, timeoutMs);

    const onMessage = (ev: MessageEvent) => {
      const data = ev.data as {
        type: string;
        requestId: string;
        caption?: string;
        detections?: VisionDetectionItem[];
        error?: string;
      };
      if (!data || data.requestId !== requestId) return;
      window.clearTimeout(timer);
      worker.removeEventListener('message', onMessage);
      if (data.type === 'result') {
        resolve({
          caption: data.caption ?? '',
          detections: data.detections ?? [],
        });
      } else {
        reject(new Error(data.error ?? 'Worker error'));
      }
    };

    worker.addEventListener('message', onMessage);
    worker.postMessage({ type: 'analyze', requestId, imageDataUrl });
  });
}

function extractFrameMetrics(canvas: HTMLCanvasElement): {
  grayscale: Uint8Array;
  histogram: number[];
  barSummary: string;
} {
  const w = 128;
  const h = 72;
  const probe = document.createElement('canvas');
  probe.width = w;
  probe.height = h;
  const ctx = probe.getContext('2d');
  if (!ctx) {
    return { grayscale: new Uint8Array(0), histogram: new Array(16).fill(0), barSummary: '' };
  }
  ctx.drawImage(canvas, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);
  const grayscale = new Uint8Array(w * h);
  const histogram = new Array<number>(16).fill(0);
  let brightCyanOrRedHudPixels = 0;

  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    grayscale[p] = lum;
    const bin = Math.min(15, Math.floor(lum / 16));
    histogram[bin]++;
    if ((r > 190 && g < 85 && b < 85) || (b > 190 && g > 170 && r < 95)) {
      brightCyanOrRedHudPixels++;
    }
  }

  const hudDensity = ((brightCyanOrRedHudPixels / (w * h)) * 100).toFixed(1);
  return {
    grayscale,
    histogram,
    barSummary: `HUD color-bar telemetry density ${hudDensity}%`,
  };
}

async function fileToCanvas(file: File): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Unable to decode image'));
      img.src = url;
    });

    const maxDim = 1024;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function extractVideoKeyframes(
  file: File,
  maxKeyframes = 5
): Promise<Array<{ timestampSec: number; dataUrl: string; barSummary: string }>> {
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'metadata';

  try {
    video.src = url;
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error('Unable to read video metadata'));
    });

    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 5;
    const sampleCount = Math.min(12, Math.max(maxKeyframes, Math.ceil(duration)));
    const step = duration / sampleCount;

    const canvas = document.createElement('canvas');
    const maxW = 960;
    const scale = Math.min(1, maxW / Math.max(1, video.videoWidth));
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const ctx = canvas.getContext('2d');

    const selected: Array<{ timestampSec: number; dataUrl: string; barSummary: string }> = [];
    let prevHistogram: number[] | null = null;

    for (let i = 0; i < sampleCount && selected.length < maxKeyframes; i++) {
      const targetTime = Math.min(duration - 0.05, Math.max(0, i * step + step * 0.25));
      video.currentTime = targetTime;
      await new Promise<void>((resolve) => {
        const onSeeked = () => {
          video.removeEventListener('seeked', onSeeked);
          resolve();
        };
        video.addEventListener('seeked', onSeeked);
      });

      if (!ctx) continue;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const metrics = extractFrameMetrics(canvas);
      const sharpness = computeLaplacianVariance(metrics.grayscale, 128, 72);

      // Skip blurry frames unless we have zero frames so far
      if (sharpness < 35 && selected.length > 0) {
        continue;
      }

      // Skip near-duplicate frames via histogram delta
      if (prevHistogram && computeHistogramDelta(prevHistogram, metrics.histogram) < 0.14) {
        continue;
      }

      prevHistogram = metrics.histogram;
      selected.push({
        timestampSec: Number(targetTime.toFixed(2)),
        dataUrl: canvas.toDataURL('image/jpeg', 0.85),
        barSummary: metrics.barSummary,
      });
    }

    if (selected.length === 0 && ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const metrics = extractFrameMetrics(canvas);
      selected.push({
        timestampSec: 0,
        dataUrl: canvas.toDataURL('image/jpeg', 0.85),
        barSummary: metrics.barSummary,
      });
    }

    return selected;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function runOcrOnDataUrl(dataUrl: string): Promise<string[]> {
  try {
    const ocr = await getOcr();
    const res = await ocr.detect(dataUrl);
    return (res?.texts ?? []).map((line) => line.text).filter(Boolean);
  } catch {
    return [];
  }
}

export async function analyzeGameMediaClientSide(
  file: File,
  onProgress?: (stage: string) => void
): Promise<VisionScenePayload> {
  const isVideo = file.type.startsWith('video/');
  const lowMemory = isLowMemoryDevice();
  const engineMode: VisionScenePayload['engineMode'] = lowMemory ? 'low-memory-ocr' : 'florence2-ocr';

  onProgress?.(isVideo ? 'Extracting distinct keyframes...' : 'Scanning game frame...');

  const frames = isVideo
    ? await extractVideoKeyframes(file, 5)
    : await (async () => {
        const canvas = await fileToCanvas(file);
        const metrics = extractFrameMetrics(canvas);
        return [
          {
            timestampSec: 0,
            dataUrl: canvas.toDataURL('image/jpeg', 0.88),
            barSummary: metrics.barSummary,
          },
        ];
      })();

  const timeline: VisionTimelineEvent[] = [];

  for (let i = 0; i < frames.length; i++) {
    const frame = frames[i];
    onProgress?.(
      lowMemory
        ? `Running low-memory HUD OCR (${i + 1}/${frames.length})...`
        : `Running OCR + Florence-2 (${i + 1}/${frames.length})...`
    );

    const ocrLines = await runOcrOnDataUrl(frame.dataUrl);
    let caption = frame.barSummary;
    let detections: VisionDetectionItem[] = [];

    if (!lowMemory) {
      try {
        const florence = await runFlorenceInWorker(frame.dataUrl);
        if (florence.caption) caption = florence.caption;
        detections = florence.detections;
      } catch {
        // Graceful fallback to pixel/HUD + OCR summary when WebGPU/model download is blocked
        caption = ocrLines.length > 0 ? `HUD detected: ${ocrLines.slice(0, 4).join(' · ')}` : frame.barSummary;
      }
    }

    timeline.push({
      timestampSec: frame.timestampSec,
      caption,
      ocrLines,
      detections,
    });
  }

  const payload = buildScenePayload({
    sourceType: isVideo ? 'video' : 'image',
    engineMode,
    timeline,
  });

  // Sync structured scene payload to VITE_API_BASE_URL if configured
  const apiBase = import.meta.env.VITE_API_BASE_URL?.trim();
  if (apiBase) {
    try {
      await fetch(`${apiBase.replace(/\/$/, '')}/api/v1/vision/resolve-scene`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // Non-blocking sync: local vision payload still proceeds to Step 2
    }
  }

  return payload;
}
