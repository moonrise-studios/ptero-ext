# Contributing to Moonrise for Pterodactyl

## Repository layout

| Path | Contents |
| --- | --- |
| [extensions/](extensions/) | One workspace per extension. Client registrations live in `src/client/`. PHP providers, controllers and models live in `src/backend/` where needed. |
| [themes/](themes/) | One workspace per theme. [Moonrise](themes/moonrise/) registers its views in [theme.tsx](themes/moonrise/src/theme.tsx) and styles them in [theme.css](themes/moonrise/src/theme.css) and [views/](themes/moonrise/src/views/). |
| [scripts/package.mjs](scripts/package.mjs) | Builds and checks each selected workspace, then packages its runtime files and the repository licence. |
| [.github/workflows/check.yml](.github/workflows/check.yml) | Shared checks for pushes and pull requests. |

The root [package.json](package.json) declares both workspace groups. Keep one [lockfile](package-lock.json) at the root. The SDK checkout, installed dependencies, build output and local archives are ignored by Git.

## Run the checks

Complete [Build from source](README.md#build-from-source) first. Prepare the SDK test runtime after cloning or changing the Panel checkout. This installs the panel’s JavaScript dependencies and runs its SDK preparation script.

```sh
npm run sdk:prepare
npm run typecheck
npm run build
npm test
find extensions themes -name '*.php' -print0 | xargs -0 -n 1 php -l
```

To iterate on a single workspace, pass its npm name. For example, the theme directory is `themes/moonrise` and its workspace name is `moonrise-theme`.

```sh
npm run typecheck --workspace moonrise-theme
npm test --workspace moonrise-theme
npm run build --workspace moonrise-theme
```

Use a disposable panel to check extension interactions. See the [theme compatibility checklist](themes/moonrise/#verify) and [account invitation integration test](extensions/account-management/#verify).

## Package a change

Keep the SDK checkout in `.panel` even if you package with a different Panel installation. Point `PANEL_DIR` at the directory containing `artisan` and `vendor/autoload.php`. Run from the repository root with the panel’s PHP environment available.

```sh
PANEL_DIR=/path/to/panel npm run package -- moonrise-theme moonrise-account-management
```

Inspect the resulting `.pteroext` files in `artifacts/`. The filename uses the workspace name and version. The panel identifies upgrades by the ID in `extension.json`. For example, Panel Optimizations keeps the original `moonrise-no-page-fade` ID so existing installations can upgrade.

## Add a package

1. Create a directory under `extensions/` or `themes/`. Include a README, `extension.json` and a private `package.json` with a unique workspace name. Keep the two versions in sync.
2. Give the manifest a unique ID. Keep any routes, migrations, assets and licence notices with the package. Use distinct database table names for each extension.
3. Reference the SDK with `file:../../.panel/packages/sdk`. Provide `build` and `typecheck` scripts. Add a `test` script for automated tests. The root commands discover both workspace groups.
4. Run `npm install` at the root to update the lockfile. Run the checks, build the archive and verify installation in a test panel.
5. Link the package from the [catalogue](README.md) and document its controls, permissions and upgrade behaviour.
