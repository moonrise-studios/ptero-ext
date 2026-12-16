# Moonrise Hosting Check-ins

Ask the owner of a hosted container whether they still need it. Staff open check-ins as needed and review responses in the Panel.

1. Install and enable the package under **Admin → Extensions**, then reload your browser tab.
2. Open **Admin → Hosting Check-ins**, select a server, and choose how many days the owner has to reply.
3. The owner sees a prompt on their server console and can answer **Still needed** or **Ready to release** in the server's **Hosting Check-ins** tab.
4. Review open, overdue, and answered check-ins in the admin queue. Close a check-in once you've followed up. Late replies are accepted while the check-in is open and the owner can access the server.

Check-ins are opened by staff while a server is accessible to its owner. A missing reply or a release response does not stop, suspend, or delete a container. If ownership changes, close the old check-in before opening one for the new owner.

If enabling version 1.0.0 failed on MySQL or MariaDB, upload version 1.0.2 through **Admin → Extensions → Install**, confirm the replacement, then enable it. The updated migration can complete if the first attempt left the table in place.

## Package from source

Follow the [root build instructions](../../README.md#build-from-source). Build this workspace with `npm run build --workspace moonrise-hosting-check-ins`. From your configured Panel directory, run:

```sh
php artisan p:extension:doctor /path/to/ptero-ext/extensions/hosting-check-ins
php artisan p:extension:pack /path/to/ptero-ext/extensions/hosting-check-ins --output=/path/to/ptero-ext/artifacts/moonrise-hosting-check-ins-1.0.2.pteroext
zip -j /path/to/ptero-ext/artifacts/moonrise-hosting-check-ins-1.0.2.pteroext /path/to/ptero-ext/LICENSE
```
