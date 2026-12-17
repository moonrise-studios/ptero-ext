# Moonrise Studios Pterodactyl Extensions

We build and maintain these Pterodactyl Panel 2.0 extensions ourselves for the things we need at Moonrise Studios. We share them as open source in case other panel operators find them useful too.

Each extension has its own manifest, version, and installable package.

| Extension | What it does |
| --- | --- |
| [Moonrise Account Management](extensions/account-management/) | Choose default names and a welcome greeting for new subusers, and optionally let them complete their profile. |
| [Moonrise Panel Optimizations](extensions/panel-optimizations/) | Tune page fades, loading feedback, and background polling. |
| [Moonrise Hosting Check-ins](extensions/hosting-check-ins/) | Ask hosted server owners whether they still need their containers. |
| [Moonrise Resource Requests](extensions/resource-requests/) | Let server owners request changes to their assigned resources. |
| [Moonrise Node Capacity](extensions/node-capacity/) | Compare RAM, disk, and port headroom across nodes. |
| [Moonrise Panel Alerts](extensions/panel-alerts/) | Publish maintenance notices and other alerts as banners across the Panel. |

## Install an extension

Upload its `.pteroext` file under **Admin → Extensions → Install**, select **Enable after install**, then reload the Panel in your browser. Each extension's README explains where to find its controls.

## Build from source

From the repository root, use Node.js 22.12 or newer and the SDK from Pterodactyl's stable 2.0.0 tag:

```sh
git clone --depth 1 --branch v2.0.0 https://github.com/pterodactyl/panel.git .panel
npm ci
npm run typecheck
npm run build
```

To build just one extension, pass its workspace name:

```sh
npm run build --workspace moonrise-panel-alerts
```

Use a configured Pterodactyl 2.0 installation to run `p:extension:doctor` and `p:extension:pack` against the individual extension directory. See the extension's README for the exact commands.

## Add an extension

Create a folder under `extensions/` with its own `extension.json`, `package.json`, and README. Use a unique extension ID and keep its source, migrations, and build output inside that folder. Give the workspace `build` and `typecheck` scripts so the root checks include it. Frontend workspaces can use the shared SDK at `file:../../.panel/packages/sdk`. Run `npm install` from the root to update the shared lockfile.

## License

[MIT](LICENSE)
