# Moonrise Panel Alerts

Publish maintenance notices, service interruptions, and other announcements on Pterodactyl Panel 2.0.

## Install and publish

1. Upload `moonrise-panel-alerts-1.0.0.pteroext` under **Admin → Extensions → Install** and select **Enable after install**.
2. Reload the page in your browser. Panel navigation is built when the browser loads the page.
3. Open **Panel Alerts** in the admin sidebar, then select **Create alert**.
4. Enter a title and a message. Choose **Info** for a general notice, **Warning** for planned maintenance or reduced service, or **Alert** for an urgent incident.
5. Select **Save draft**, then **Enable** when the banner should go live. Use **Edit** to update it and **Disable** to take it down.

If the sidebar entry is missing after installation, reload the browser tab and check **Admin → Extensions** for any loading errors. You can also open `/panel/moonrise-panel-alerts` directly on your Panel.

Only root administrators can manage alerts. Enabled messages are public and appear near the top of the dashboard, sign-in pages, and supported server, account, and admin pages. The most urgent banners appear first. Open pages refresh alerts about once a minute while visible.

## Package from source

Follow the repository's [build instructions](../../README.md#build-from-source). From your configured Panel directory, run:

```sh
php artisan p:extension:doctor /path/to/ptero-ext/extensions/panel-alerts
php artisan p:extension:pack /path/to/ptero-ext/extensions/panel-alerts --output=/path/to/ptero-ext/artifacts/moonrise-panel-alerts-1.0.0.pteroext
zip -j /path/to/ptero-ext/artifacts/moonrise-panel-alerts-1.0.0.pteroext /path/to/ptero-ext/LICENSE
```

To install from the Panel host instead of uploading through the admin UI:

```sh
php artisan p:extension:install /path/to/moonrise-panel-alerts-1.0.0.pteroext --enable
```

See the [Pterodactyl extension documentation](https://docs.pterodactyl.io/v2/extensions) for how the Panel handles updates and removal.
