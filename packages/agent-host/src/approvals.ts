import type {
  PlanningStateEvent,
  PlanProposal,
  RacpApprovalRequest,
  RacpApprovalResponse,
  RacpApprovalResult,
  RacpPermissionMode,
  ToolPermissionRequest,
} from "@pi-desktop/shared";
import {
  RACP_CONTRACT_APPROVAL_DECISIONS,
  RACP_PERMISSION_MODES,
  RACP_TOOL_APPROVAL_DECISIONS,
} from "@pi-desktop/shared";

import { racpError } from "./errors.js";
import type { Clock, Principal } from "./ports.js";

/** Keep the broadcast policy unchanged; only a paired owner sees the local tool choices. */
export function approvalForPrincipal(request: RacpApprovalRequest, principal: Principal): RacpApprovalRequest {
  if (request.kind !== "tool" || !principal.pairedDevice || !principal.roles.includes("owner")
    || !request.allowedDecisions.includes("allow-once") || request.allowedDecisions.includes("allow-session")) return request;
  return { ...request, allowedDecisions: [...request.allowedDecisions, "allow-session"] };
}

/** How the Host settles a decision. Electron Main adapts `permissions.resolve`
 * and the Plan/Goal `plans.resolve` flow, which needs ids only Main tracks. */
export interface ApprovalPort {
  resolveTool(requestId: string, decision: "allow-once" | "allow-session" | "deny"): Promise<void>;
  resolveContract(input: {
    proposalId: string;
    sessionId: string;
    action: "approve" | "reject";
    permissionMode?: RacpPermissionMode;
    version?: number;
  }): Promise<void>;
  /** Open tool requests as Host state (`permissions.pending`). */
  listPendingTools(sessionId?: string): Promise<PendingToolRequest[]>;
  /** Durable Plan/Goal proposals survive the turn that submitted them. */
  listPendingContracts(sessionId: string): Promise<PlanProposal[]>;
}

export type PendingToolRequest = ToolPermissionRequest & {
  createdAt: string;
  expiresAt?: string;
};

type PendingApproval = {
  request: RacpApprovalRequest;
  expiresAtMs: number;
  version?: number;
};

const MAX_REMEMBERED_RESULTS = 1000;

/**
 * Pending approvals as Host state (spec §5.5, §9.3). The first valid decision
 * wins across local and remote clients; later valid responses receive the
 * stored result with `alreadyResolved: true`.
 */
export class ApprovalBroker {
  private readonly pending = new Map<string, PendingApproval>();
  private readonly results = new Map<string, RacpApprovalResult>();

  constructor(
    private readonly port: ApprovalPort,
    private readonly clock: Clock,
  ) {}

  fromToolPermission(
    request: ToolPermissionRequest,
    context: { turnId: string; revision: number; lifetimeMs: number; allowSession: boolean; expiresAt?: string },
  ): RacpApprovalRequest {
    const existing = this.pending.get(request.requestId);
    if (existing) return existing.request;
    const expiresAtMs = context.expiresAt
      ? Date.parse(context.expiresAt)
      : this.clock.now() + context.lifetimeMs;
    const approval: RacpApprovalRequest = {
      id: request.requestId,
      sessionId: request.sessionId,
      turnId: context.turnId,
      kind: "tool",
      summary: `${request.toolName}: ${request.reason}`,
      expiresAt: new Date(expiresAtMs).toISOString(),
      revision: context.revision,
      toolName: request.toolName,
      risk: request.risk,
      ...(request.agentName ? { agentName: request.agentName } : {}),
      ...(request.parentToolCallId ? { parentToolCallId: request.parentToolCallId } : {}),
      ...(request.nestedParentToolCallId ? { nestedParentToolCallId: request.nestedParentToolCallId } : {}),
      allowedDecisions: context.allowSession
        ? [...RACP_TOOL_APPROVAL_DECISIONS]
        : RACP_TOOL_APPROVAL_DECISIONS.filter((decision) => decision !== "allow-session"),
    };
    this.pending.set(approval.id, { request: approval, expiresAtMs });
    return approval;
  }

  /** A Plan or Goal proposal awaiting approval: a session-level transition. */
  fromPlanningState(
    event: PlanningStateEvent,
    context: { turnId: string; revision: number; lifetimeMs: number },
  ): RacpApprovalRequest | null {
    if (event.state !== "awaiting_approval" || !event.proposalId) return null;
    if (this.results.has(event.proposalId)) return null;
    const existing = this.pending.get(event.proposalId);
    if (existing && existing.expiresAtMs > this.clock.now()) return existing.request;
    const expiresAtMs = event.proposal?.expiresAt
      ? Date.parse(event.proposal.expiresAt)
      : this.clock.now() + context.lifetimeMs;
    const approval: RacpApprovalRequest = {
      id: event.proposalId,
      sessionId: event.sessionId,
      turnId: context.turnId,
      kind: event.kind ?? "plan",
      summary: event.title ?? `${event.kind ?? "plan"} proposal`,
      expiresAt: new Date(expiresAtMs).toISOString(),
      revision: context.revision,
      ...(event.title ? { title: event.title } : {}),
      ...(event.question ? { question: event.question } : {}),
      ...(event.artifact ? { artifact: event.artifact } : {}),
      allowedDecisions: [...RACP_CONTRACT_APPROVAL_DECISIONS],
      allowedPermissionModes: [...RACP_PERMISSION_MODES],
    };
    this.pending.set(approval.id, { request: approval, expiresAtMs, version: event.version });
    return approval;
  }

  /** Pull open tool requests the Host already has, for a late attach. */
  async syncPendingTools(
    sessionId: string,
    context: { turnId: string; revision: number; lifetimeMs: number; allowSession: boolean },
  ): Promise<RacpApprovalRequest[]> {
    const open = await this.port.listPendingTools(sessionId);
    return open.map((request) =>
      this.fromToolPermission(
        request,
        request.expiresAt ? { ...context, expiresAt: request.expiresAt } : context,
      ),
    );
  }

  /** Restore session-level approvals for a phone that attaches after submission or restart. */
  async syncPendingContracts(
    sessionId: string,
    context: { revision: number; lifetimeMs: number },
  ): Promise<void> {
    const proposals = await this.port.listPendingContracts(sessionId);
    for (const proposal of proposals) {
      if (proposal.status !== "pending" || proposal.sessionId !== sessionId) continue;
      this.fromPlanningState({
        sessionId, state: "awaiting_approval", proposalId: proposal.id,
        kind: proposal.kind, title: proposal.title, question: proposal.question,
        artifact: proposal.artifact, version: proposal.version, proposal,
      }, { ...context, turnId: proposal.turnId });
    }
  }

  list(sessionId?: string): RacpApprovalRequest[] {
    const now = this.clock.now();
    return [...this.pending.values()]
      .filter((entry) => entry.expiresAtMs > now)
      .map((entry) => entry.request)
      .filter((request) => !sessionId || request.sessionId === sessionId)
      .sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));
  }

  get(approvalId: string): RacpApprovalRequest | undefined {
    return this.pending.get(approvalId)?.request;
  }

  result(approvalId: string): RacpApprovalResult | undefined {
    return this.results.get(approvalId);
  }

  async resolve(
    response: RacpApprovalResponse,
    principal: Principal,
    currentRevision: number,
  ): Promise<RacpApprovalResult> {
    const remembered = this.results.get(response.approvalId);
    if (remembered) return { ...remembered, alreadyResolved: true };
    const entry = this.pending.get(response.approvalId);
    if (!entry) throw racpError("NOT_FOUND", `approval ${response.approvalId} is not open`);
    if (entry.expiresAtMs <= this.clock.now()) {
      this.settle(response.approvalId, { status: "expired", revision: currentRevision });
      throw racpError("APPROVAL_EXPIRED", "the approval is no longer executable");
    }
    const expected = response.context.expectedRevision;
    if (typeof expected === "number" && expected !== entry.request.revision) {
      throw racpError("APPROVAL_STALE", "the approval response targets an old revision", {
        details: { expectedRevision: expected, approvalRevision: entry.request.revision },
      });
    }
    const decisions = approvalForPrincipal(entry.request, principal).allowedDecisions;
    if (!decisions.includes(response.decision)) {
      throw racpError("INVALID_ARGUMENT", `decision ${response.decision} is not offered by this approval`);
    }
    if (entry.request.kind === "tool") {
      await this.port.resolveTool(
        entry.request.id,
        response.decision as "allow-once" | "allow-session" | "deny",
      );
    } else {
      const action = response.decision as "approve" | "reject";
      if (action === "approve") {
        const modes: readonly string[] = entry.request.allowedPermissionModes ?? [];
        if (!response.permissionMode || !modes.includes(response.permissionMode)) {
          throw racpError("INVALID_ARGUMENT", "a contract approval requires a permissionMode from allowedPermissionModes");
        }
      }
      await this.port.resolveContract({
        proposalId: entry.request.id,
        sessionId: entry.request.sessionId,
        action,
        ...(response.permissionMode ? { permissionMode: response.permissionMode } : {}),
        ...(entry.version !== undefined ? { version: entry.version } : {}),
      });
    }
    return this.settle(response.approvalId, {
      status: "resolved",
      decision: response.decision,
      ...(response.permissionMode ? { permissionMode: response.permissionMode } : {}),
      revision: currentRevision,
      by: principal.subject,
    });
  }

  /**
   * The desktop card or the Host itself settled the request. Records the
   * outcome so a later remote response gets `alreadyResolved` instead of a
   * second execution.
   */
  settle(
    approvalId: string,
    outcome: {
      status: RacpApprovalResult["status"];
      decision?: RacpApprovalResult["decision"];
      permissionMode?: RacpPermissionMode;
      revision: number;
      by?: string;
    },
  ): RacpApprovalResult {
    this.pending.delete(approvalId);
    const result: RacpApprovalResult = {
      approvalId,
      status: outcome.status,
      ...(outcome.decision ? { decision: outcome.decision } : {}),
      ...(outcome.permissionMode ? { permissionMode: outcome.permissionMode } : {}),
      alreadyResolved: false,
      revision: outcome.revision,
    };
    this.results.set(approvalId, result);
    while (this.results.size > MAX_REMEMBERED_RESULTS) {
      const oldest = this.results.keys().next().value;
      if (oldest === undefined) break;
      this.results.delete(oldest);
    }
    return result;
  }

  /** The owner disposed a temporary session, including its pending contract. */
  releaseSession(sessionId: string): void {
    for (const [id, entry] of this.pending) {
      if (entry.request.sessionId === sessionId) this.pending.delete(id);
    }
  }

  /** Turn cleanup cancels tool requests; durable Plan/Goal approvals remain open. */
  cancelToolsForSession(sessionId: string, revision: number): RacpApprovalResult[] {
    const closed: RacpApprovalResult[] = [];
    for (const entry of [...this.pending.values()]) {
      if (entry.request.sessionId !== sessionId || entry.request.kind !== "tool") continue;
      closed.push(this.settle(entry.request.id, { status: "canceled", revision }));
    }
    return closed;
  }
}
