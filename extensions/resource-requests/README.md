# Moonrise Resource Requests

Give hosted server owners a way to ask Moonrise staff for a change to their RAM, disk, or port allocation limit.

1. Install and enable the package under **Admin → Extensions**, then reload your browser tab.
2. The server owner opens **Resource Requests** on their server. They enter the requested totals and a reason. Each server owner can have one pending request per server.
3. Root admins open **Admin → Resource Requests** to compare requested values with current ones and approve or decline. An optional staff note appears with the decision on the owner's server tab.
4. Apply approved changes separately in the Panel's server build settings.

Requests belong to the owner who submitted them. If the server changes hands, staff can decline an outstanding request from the previous owner. Approval records the staff decision and leaves infrastructure settings to staff.

## Package from source

Follow the [root build instructions](../../README.md#build-from-source). Build this workspace with `npm run build --workspace moonrise-resource-requests`. From your configured Panel directory, run:

```sh
php artisan p:extension:doctor /path/to/ptero-ext/extensions/resource-requests
php artisan p:extension:pack /path/to/ptero-ext/extensions/resource-requests --output=/path/to/ptero-ext/artifacts/moonrise-resource-requests-1.0.1.pteroext
zip -j /path/to/ptero-ext/artifacts/moonrise-resource-requests-1.0.1.pteroext /path/to/ptero-ext/LICENSE
```
