# ST Pocket

A dual-entry smartphone interface extension for SillyTavern.

> ST Pocket is a temporary project codename; the final product name will be chosen later.

## Version 0.3.2

- Added 13 built-in app placeholders across four desktop pages.
- Added desktop page indicators, tap navigation, and horizontal swipe navigation.
- Preserved the floating launcher, magic-wand entry, inline marker, app registration API, and starter themes.

## Extension API

```js
STPocket.registerApp({
  id: 'example',
  name: '示例应用',
  icon: '✦',
  color: 'slate',
  description: '应用简介',
  render: ({ bus, storage, root, app }) => '<p>应用页面</p>',
});
```

Subscribe with `STPocket.events.on(name, callback)`; use `STPocket.storage.get/set` for namespaced settings.

## Install

Copy this repository into `SillyTavern/data/<user>/extensions/st-pocket/`, then reload extensions.

Inline marker: `<st-pocket></st-pocket>`
