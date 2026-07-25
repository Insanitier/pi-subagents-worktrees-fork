/**
 * pi-subagents-worktrees-fork — git worktree isolation for pi-subagents-fork.
 *
 * Registers a WorkspaceProvider that runs opted-in subagents in a temporary
 * git worktree. The core consults the provider for every child run; this
 * package decides which agents get a worktree (via the worktreeAgents config)
 * and brackets the run with git plumbing.
 *
 * The provider is registered once at extension init via the published
 * SubagentsService. This fork vendors a minimal service accessor so it does
 * not depend on the npm @gotgenes/pi-subagents package. It still talks to
 * pi-subagents-fork through the same global Symbol.
 * List this package after pi-subagents-fork in settings.json (Pi loads in
 * order). If the service is absent, the extension no-ops.
 */

import {
  type ExtensionAPI,
  getAgentDir,
} from "@earendil-works/pi-coding-agent";
import { getSubagentsService } from "#src/service";
import { loadWorktreesConfig } from "#src/config";
import { debugLog } from "#src/debug";
import { WorktreeWorkspaceProvider } from "#src/workspace-provider";
import { pruneWorktrees } from "#src/worktree";

export default function piSubagentsWorktrees(pi: ExtensionAPI): void {
  const config = loadWorktreesConfig(getAgentDir(), process.cwd());

  // Best-effort crash recovery: clear worktrees orphaned by a prior crash.
  pruneWorktrees(process.cwd());

  const service = getSubagentsService();
  if (!service) {
    debugLog(
      "subagents service unavailable — worktree provider not registered",
      undefined,
    );
    return;
  }

  const unregister = service.registerWorkspaceProvider(
    new WorktreeWorkspaceProvider(config),
  );
  pi.on("session_shutdown", () => unregister());
}
