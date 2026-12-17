# Moonrise for Pterodactyl

Moonrise Studios maintains these extensions and themes for Pterodactyl Panel 2.0. See the [package catalogue](README.md) and [contributor guide](CONTRIBUTING.md).

## Navigate

- `extensions/<name>/` is one independently versioned npm workspace and installable extension. Its manifest is `extension.json`.
- `themes/<name>/` contains independently packaged themes. [Moonrise](themes/moonrise/) extends Classic. Preserve SDK slots for extension content when changing a view.
- [Panel Alerts](extensions/panel-alerts/) is an example extension. UI and slot registrations live in `src/client/`. The PHP provider, model, and controller live in `src/backend/`. Route files and migrations sit beside `src/`.
- The root owns the npm lockfile and shared CI checks. The official Panel SDK checkout (`.panel/`), dependencies, builds, and packaged archives are generated locally and ignored.

## Build and verify

- Follow the [root setup instructions](README.md#build-from-source) for the pinned SDK and `npm ci`. Run `npm run typecheck` and `npm run build` at the root. Add `--workspace <package-name>` to check one package. Run `npm run sdk:prepare` once per SDK checkout before running `npm test`.
- For PHP changes, run `php -l` on changed PHP files. From a configured Panel checkout, run `php artisan p:extension:doctor <extension-directory>` before packaging that directory. The root `npm run package -- <workspace-name>` command runs this check and adds the licence. Follow the package README for installation and verification.
- For Panel Alerts changes, verify the admin screen and check that drafts stay hidden, enabled alerts appear, and disabling an alert removes it. Management routes require root admin access. The public endpoint returns enabled banner content only.

## Maintain

Keep each package’s manifest, source, assets, routes, migrations and documentation together. Use unique extension IDs and table names. Keep the package and manifest versions aligned, and update the root lockfile when workspace dependencies change.
