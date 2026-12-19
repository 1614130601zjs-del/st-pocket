# ST Pocket

A dual-entry smartphone interface extension for SillyTavern.

> **ST Pocket** is a temporary repository/project codename. The final product name will be chosen later.

## First scaffold

- A standalone phone window opened by a floating launcher.
- An inline adapter that mounts the same phone UI when a `<st-pocket></st-pocket>` marker appears in message content.
- Shared event bus and namespaced local storage.
- A small placeholder app grid: Messages, Contacts, Gallery, and Settings.

## Current structure

```text
manifest.json   SillyTavern extension manifest
index.js        Core state, storage, renderer, and both adapters
style.css       Shared phone shell styles
```

The first commit keeps the runtime dependency-free so the extension can be loaded without a bundler. As the project grows, these responsibilities will be split into the planned modules below.

## Planned architecture

- **Core** — phone state, page routing, event system.
- **Renderer** — shared phone shell and app UI.
- **Adapters** — inline message entry and standalone extension entry.
- **Storage** — chat history, contacts, app data, and settings.
- **Skin** — shared style tokens mapped to message, inline-phone, and standalone-phone renderers.

## Install for local testing

Copy this repository folder into:

`SillyTavern/data/<user>/extensions/st-pocket/`

Then reload extensions or restart SillyTavern.

## Inline marker

Add this marker to a message body to test the inline entry:

`<st-pocket></st-pocket>`

## Next milestones

1. Split the initial scaffold into maintainable modules.
2. Add chat-aware data namespaces and message-history capture.
3. Define shared skin tokens and map them to the three visual surfaces.
4. Add synchronization rules for regeneration, deletion, and chat switching.
