# ST Pocket

A dual-entry smartphone interface extension for SillyTavern.

> Working project codename: **ST Pocket**. The final product name will be chosen later.

## First milestone

- A standalone phone window opened from the SillyTavern extension launcher.
- An inline adapter that mounts the same phone UI inside a chat message when an explicit marker is present.
- Shared core, storage, renderer, and skin configuration contracts.

## Architecture

```text
src/
  core/       Shared state and event bus
  storage/    Namespaced local persistence
  renderer/   Shared phone UI
  adapters/   Standalone and inline entry points
```

The first scaffold intentionally keeps the runtime dependency-free and avoids coupling the phone UI to SillyTavern's internal message DOM beyond the inline adapter.

## Development

This repository is an extension source scaffold. Copy the repository folder into `SillyTavern/data/<user>/extensions/st-pocket/`, then restart or reload extensions.

The extension currently provides a basic phone shell and placeholder apps. Chat-history capture and cross-renderer skin synchronization are planned follow-up milestones.
