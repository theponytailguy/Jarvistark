# D4 — Coding-agent integrations

**Status** User-directed implementation

**Date** 2026-12-02

## Decision

Ship Jarvistark as an extension inside existing coding agents. Claude Code uses a native plugin and slash skills. Cursor uses project skills, a project rule and the local engine. Codex retains its native plugin. Other compatible Agent Skills hosts can use the project installation.

The host provides the model, conversation, filesystem tools and command execution. The same deterministic engine manages intent, reviews, task readiness and evidence for every host. The default build packages these integrations. Browser code supports optional development and local review.

## Review contract

The agent obtains `review --format json`, presents the exact proposed content and asks the person to decide. The decision names `reviewedHead`, the person, an action and the selected IDs or scope answers. `record-review` validates the decision and rejects a changed journal before committing it. Review events from this path carry `reviewMethod: host-attested`.

Human authorization is enforced by the host's permission and interaction controls. The Claude plugin requests permission for the decision command through `PreToolUse`. Compatible hosts must keep that command subject to human approval. Interactive terminal review remains available. These records attest to what the host reports. They carry the journal's existing trust model and require a trusted host.

## Distribution

Builds produce self-contained Claude Code and Codex marketplaces plus a portable bundle. The project installer copies the engine to `.jarvistark-tools/` and registers skills in the selected host's project directory. Installation preserves unrelated files, accepts identical retries and rejects divergent integration files.

Hosted model adapters and autonomous task orchestration remain future extensions to the accepted guided loop. The skill protocol and journal remain shared across hosts.
