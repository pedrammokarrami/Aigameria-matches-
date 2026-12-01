/// <reference lib="webworker" />
import {
  AutoProcessor,
  AutoTokenizer,
  Florence2ForConditionalGeneration,
  RawImage,
  env,
} from '@huggingface/transformers';

env.allowLocalModels = false;

const MODEL_ID = 'onnx-community/Florence-2-base-ft';

interface AnalyzeFrameMessage {
  type: 'analyze';
  requestId: string;
  imageDataUrl: string;
}

type FlorencePipeline = {
  model: Awaited<ReturnType<typeof Florence2ForConditionalGeneration.from_pretrained>>;
  processor: Awaited<ReturnType<typeof AutoProcessor.from_pretrained>>;
  tokenizer: Awaited<ReturnType<typeof AutoTokenizer.from_pretrained>>;
};

let modelPromise: Promise<FlorencePipeline> | null = null;

async function detectPreferredDevice(): Promise<'webgpu' | 'wasm'> {
  try {
    const nav = self.navigator as Navigator & { gpu?: { requestAdapter?: () => Promise<unknown | null> } };
    if (nav?.gpu?.requestAdapter) {
      const adapter = await nav.gpu.requestAdapter();
      if (adapter) return 'webgpu';
    }
  } catch {
    // Fallback to wasm
  }
  return 'wasm';
}

function getPipeline(): Promise<FlorencePipeline> {
  if (!modelPromise) {
    modelPromise = (async () => {
      const device = await detectPreferredDevice();
      const dtype = device === 'webgpu' ? 'fp16' : 'q4';

      const [processor, tokenizer, model] = await Promise.all([
        AutoProcessor.from_pretrained(MODEL_ID),
        AutoTokenizer.from_pretrained(MODEL_ID),
        Florence2ForConditionalGeneration.from_pretrained(MODEL_ID, {
          dtype: {
            embed_tokens: dtype,
            vision_encoder: dtype,
            encoder_model: dtype,
            decoder_model_merged: dtype,
          },
          device,
        }),
      ]);

      return { model, processor, tokenizer };
    })();
  }
  return modelPromise;
}

async function runTask(
  task: '<MORE_DETAILED_CAPTION>' | '<OD>',
  image: RawImage
): Promise<Record<string, unknown>> {
  const { model, processor, tokenizer } = await getPipeline();
  const prompts = (processor as unknown as { construct_prompts: (t: string) => string[] }).construct_prompts(task);
  const textInputs = tokenizer(prompts);
  const visionInputs = await (processor as unknown as (img: RawImage) => Promise<Record<string, unknown>>)(image);
  const generatedIds = await (
    model as unknown as {
      generate: (args: Record<string, unknown>) => Promise<{ slice: unknown }>;
    }
  ).generate({
    ...textInputs,
    ...visionInputs,
    max_new_tokens: 160,
  });

  const generatedText = tokenizer.batch_decode(generatedIds as never, { skip_special_tokens: false })[0] ?? '';
  const postProcess = (
    processor as unknown as {
      post_process_generation: (
        text: string,
        task: string,
        size: [number, number]
      ) => Record<string, unknown>;
    }
  ).post_process_generation;

  return postProcess(generatedText, task, [image.width, image.height]);
}

self.addEventListener('message', async (event: MessageEvent<AnalyzeFrameMessage>) => {
  const msg = event.data;
  if (!msg || msg.type !== 'analyze') return;

  try {
    const res = await fetch(msg.imageDataUrl);
    const blob = await res.blob();
    const image = await RawImage.fromBlob(blob);

    const captionResult = await runTask('<MORE_DETAILED_CAPTION>', image);
    const odResult = await runTask('<OD>', image);

    const caption = String(captionResult['<MORE_DETAILED_CAPTION>'] ?? '');
    const odRaw = odResult['<OD>'] as
      | { bboxes?: number[][]; labels?: string[] }
      | undefined;

    const detections =
      odRaw?.bboxes?.map((bbox, i) => ({
        label: odRaw.labels?.[i] ?? 'object',
        bbox: [
          Math.round(bbox[0] ?? 0),
          Math.round(bbox[1] ?? 0),
          Math.round(bbox[2] ?? 0),
          Math.round(bbox[3] ?? 0),
        ] as [number, number, number, number],
      })) ?? [];

    self.postMessage({
      type: 'result',
      requestId: msg.requestId,
      caption,
      detections,
    });
  } catch (err) {
    self.postMessage({
      type: 'error',
      requestId: msg.requestId,
      error: err instanceof Error ? err.message : 'Florence-2 worker inference failed',
    });
  }
});
