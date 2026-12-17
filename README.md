# Moonrise for Pterodactyl

A theme and six extensions for **Pterodactyl Panel 2.0**. Install them independently or use them together. Each workspace produces a separate `.pteroext` package.

[Install](#install) · [Build from source](#build-from-source) · [Contribute](CONTRIBUTING.md) · [Moonrise Servers user guides](https://docs.moonrise.gg/docs/moonrise-servers)

## Moonrise Theme

[Moonrise Theme](themes/moonrise/) brings the design of [Moonrise Docs](https://docs.moonrise.gg/) to the panel. It adds a left sidebar, server cards with resource limits, a larger console and a mobile menu. Users can switch between light, dark and device settings.

[![Moonrise dashboard with server status, addresses and resource usage](https://cdn.moonrise.gg/api/cdn/download/images/moonrise-servers-docs-dashboard.png)](themes/moonrise/)

[Theme settings and console preview](themes/moonrise/) · [Build the theme](#build-from-source)

## Extensions

| Package | What it does | Where to start |
| --- | --- | --- |
| [Account Management](extensions/account-management/) | Set default names and a welcome greeting for invited users. Offer a one-time profile form. | Admin → Extensions → Account Management → Settings |
| [Hosting Check-ins](extensions/hosting-check-ins/) | Ask owners if they still need a server and review their replies. | Admin → Hosting Check-ins |
| [Node Capacity](extensions/node-capacity/) | Compare assigned memory, disk space and free ports across nodes. | Admin → Node Capacity |
| [Panel Alerts](extensions/panel-alerts/) | Draft and publish maintenance notices across the panel and sign-in pages. | Admin → Panel Alerts |
| [Panel Optimizations](extensions/panel-optimizations/) | Adjust page transitions, loading feedback and check-in polling. | Admin → Extensions → Panel Optimizations → Settings |
| [Resource Requests](extensions/resource-requests/) | Let owners request more RAM, disk space or ports. Staff review requests and apply approved changes separately. | Server → Resource Requests |

## Install

1. Choose a package above or [build it from source](#build-from-source).
2. In **Admin → Extensions → Install**, upload its `.pteroext` file and select **Enable after install**. For an update, check the installed ID and version before confirming replacement.
3. Reload the panel. For Moonrise Theme, open **Admin → Themes** and select **Preview for me**. Choose **Activate** when you want everyone to use it.

To switch back, activate **Classic** under **Admin → Themes**. The [theme guide](themes/moonrise/#switch-back-to-classic) includes the command-line recovery option.

## Build from source

Use Node.js 22.12 or newer and npm. From the repository root, fetch the Panel 2.0.0 SDK before installing workspace dependencies.

```sh
git clone --depth 1 --branch v2.0.0 https://github.com/pterodactyl/panel.git .panel
npm ci
npm run build
```

This creates each workspace’s `dist/` directory. To build just the theme, run `npm run build --workspace moonrise-theme`.

### Create installable packages

Packaging also needs the `zip` command and a configured Panel 2.0 checkout with PHP and Composer dependencies. The packaging script uses `.panel` by default. Set `PANEL_DIR` if your configured checkout is elsewhere.

```sh
npm run package -- moonrise-theme
npm run package -- moonrise-panel-alerts
```

Run `npm run package` to package all seven workspaces. Each run typechecks and builds the selected packages, runs the panel’s extension doctor and writes versioned archives to `artifacts/`. Rebuilding a version replaces its local archive.

See [Contributing](CONTRIBUTING.md) for SDK test setup, CI checks and the repository layout.

## License

[MIT](LICENSE). The theme bundles [Clarity City and Geist Mono](themes/moonrise/#fonts) under their own font licences.
