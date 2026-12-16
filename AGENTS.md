# Moonrise Studios Pterodactyl Extensions

Moonrise Studios maintains these extensions for its own Pterodactyl Panel 2.0 needs. See [README.md](README.md) for setup and contributor instructions.

## Navigate

- `extensions/<name>/` is one independently versioned npm workspace and installable extension. Its manifest is `extension.json`.
- [Panel Alerts](extensions/panel-alerts/) is the first workspace. UI and slot registrations live in `src/client/`. The PHP provider, model, and controller live in `src/backend/`. Route files and migrations sit beside `src/`.
- The root owns the npm lockfile and shared CI checks. The official Panel SDK checkout (`.panel/`), dependencies, builds, and packaged archives are generated locally and ignored.

## Build and verify

- Follow the [root setup instructions](README.md#build-from-source) for the pinned SDK and `npm ci`. Run `npm run typecheck` and `npm run build` at the root. Add `--workspace <package-name>` to check one extension.
- For PHP changes, run `php -l` on changed PHP files. From a configured Panel checkout, run `php artisan p:extension:doctor <extension-directory>` before packaging that directory. Follow the extension README for packaging and install commands.
- For Panel Alerts changes, verify the admin screen and check that drafts stay hidden, enabled alerts appear, and disabling an alert removes it. Management routes require root admin access. The public endpoint returns enabled banner content only.

## Maintain

Keep each extension's manifest, routes, migrations, frontend, and documentation together. Use unique extension IDs and table names. Keep the package and manifest versions aligned, and update the root lockfile when workspace dependencies change.
