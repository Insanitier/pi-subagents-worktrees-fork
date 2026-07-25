/**
 * Minimal local copy of the @gotgenes/pi-subagents service accessor.
 *
 * This fork intentionally does not depend on the npm package. It reads the
 * same global Symbol that pi-subagents-fork publishes, so the two extensions
 * can interoperate without sharing node_modules.
 */

export interface WorkspaceDisposeOutcome {
  description: string;
}

export interface Workspace {
  readonly cwd: string;
  dispose(outcome: WorkspaceDisposeOutcome): { resultAddendum?: string } | undefined;
}

export interface WorkspacePrepareContext {
  readonly agentType: string;
  readonly baseCwd: string;
  readonly agentId: string;
}

export interface WorkspaceProvider {
  prepare(ctx: WorkspacePrepareContext): Promise<Workspace | undefined>;
}

export interface SubagentsService {
  registerWorkspaceProvider(provider: WorkspaceProvider): () => void;
}

const SERVICE_KEY = Symbol.for("@gotgenes/pi-subagents:service");

export function getSubagentsService(): SubagentsService | undefined {
  return (globalThis as Record<symbol, unknown>)[SERVICE_KEY] as SubagentsService | undefined;
}