# Moonrise Panel Optimizations

Install and enable the package under **Admin → Extensions**, then open **Settings** on the **Moonrise Panel Optimizations** card. Save your choices and reload the browser tab.

| Switch | Default | Effect |
| --- | --- | --- |
| Skip page fades | On | Removes the 150 ms route cross-fade. |
| Quiet hosting check-in polling | On | Background check-in reads skip the page loading bar. Requires [Hosting Check-ins](../hosting-check-ins/) 1.0.3 or later. |
| Snap loading bar updates | Off | Removes the Classic theme's loading bar width animation while keeping the progress indicator. |

The extension retains the original No Page Fade ID so it can upgrade an existing installation. Disable the extension and reload to restore the default behavior.

The Panel SDK does not expose the router preload delay. Static asset caching is configured by the web server or proxy.

## Package from source

Follow the [root build instructions](../../README.md#build-from-source), then run `npm run build --workspace moonrise-panel-optimizations`. From your configured Panel directory:

```sh
php artisan p:extension:doctor /path/to/ptero-ext/extensions/panel-optimizations
php artisan p:extension:pack /path/to/ptero-ext/extensions/panel-optimizations --output=/path/to/ptero-ext/artifacts/moonrise-panel-optimizations-1.1.0.pteroext
zip -j /path/to/ptero-ext/artifacts/moonrise-panel-optimizations-1.1.0.pteroext /path/to/ptero-ext/LICENSE
```
