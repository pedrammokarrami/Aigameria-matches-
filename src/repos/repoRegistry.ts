import type { ComponentType } from 'react';

export type ExternalRepoName =
  | 'Game-chat'
  | 'Petros-gamepad'
  | 'Ai-petros-game-analyz'
  | 'Aipetros--porojectot'
  | 'Aipetros-live-avatar-hologram';

type RepoModuleLoader = () => Promise<{ default?: ComponentType<Record<string, unknown>> }>;

// Discover any locally mounted repo files at build time without failing if folders are empty
const gameChatModules = import.meta.glob<{ default?: ComponentType<Record<string, unknown>> }>(
  '/src/repos/Game-chat/**/*.{tsx,jsx}'
);
const petrosGamepadModules = import.meta.glob<{ default?: ComponentType<Record<string, unknown>> }>(
  '/src/repos/Petros-gamepad/**/*.{tsx,jsx}'
);
const gameAnalyzModules = import.meta.glob<{ default?: ComponentType<Record<string, unknown>> }>(
  '/src/repos/Ai-petros-game-analyz/**/*.{tsx,jsx}'
);
const porojectotModules = import.meta.glob<{ default?: ComponentType<Record<string, unknown>> }>(
  '/src/repos/Aipetros--porojectot/**/*.{tsx,jsx}'
);
const liveAvatarModules = import.meta.glob<{ default?: ComponentType<Record<string, unknown>> }>(
  '/src/repos/Aipetros-live-avatar-hologram/**/*.{tsx,jsx}'
);

const MODULE_MAP: Record<ExternalRepoName, Record<string, RepoModuleLoader>> = {
  'Game-chat': gameChatModules,
  'Petros-gamepad': petrosGamepadModules,
  'Ai-petros-game-analyz': gameAnalyzModules,
  'Aipetros--porojectot': porojectotModules,
  'Aipetros-live-avatar-hologram': liveAvatarModules,
};

export function hasLocalRepoFiles(repoName: ExternalRepoName): boolean {
  return Object.keys(MODULE_MAP[repoName] ?? {}).length > 0;
}

export function resolveRepoEntryLoader(repoName: ExternalRepoName): RepoModuleLoader | null {
  const modules = MODULE_MAP[repoName] ?? {};
  const keys = Object.keys(modules);
  if (keys.length === 0) return null;

  const preferredSuffixes = [
    '/src/App.tsx',
    '/src/App.jsx',
    '/App.tsx',
    '/App.jsx',
    '/src/index.tsx',
    '/index.tsx',
  ];

  for (const suffix of preferredSuffixes) {
    const match = keys.find((k) => k.endsWith(suffix));
    if (match) return modules[match];
  }

  return modules[keys[0]] ?? null;
}

export function getGitHubRepoUrl(repoName: ExternalRepoName): string {
  return `https://github.com/pedrammokarrami/${repoName}`;
}
