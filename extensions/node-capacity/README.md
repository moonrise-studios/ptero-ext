# Moonrise Node Capacity

An admin-only, read-only overview of RAM, disk, servers, and port allocations across your Pterodactyl Panel 2.0 nodes.

## Install and use

Upload `moonrise-node-capacity-1.0.1.pteroext` under **Admin → Extensions → Install**, select **Enable after install**, then reload the browser tab. Open **Node Capacity** in the admin sidebar or go to `/panel/moonrise-node-capacity` on your Panel. Select a node name to open its settings area.

RAM and disk show assigned server limits against each node's placement limit, including the Panel's configured over-allocation. Headroom can be negative when reservations exceed the placement limit. The Panel counts unlimited servers as zero in its placement math, so the dashboard lists their counts separately. For live CPU, RAM, or disk usage, use your monitoring tools.

Free ports are Panel allocation entries with no assigned server. Maintenance nodes are marked separately. Check maintenance status and deployment restrictions before placing a workload. The page is available only to root admins.

## Build and package

Follow the [root setup instructions](../../README.md#build-from-source), then run `npm run build --workspace moonrise-node-capacity`.

From your configured Panel directory:

```sh
php artisan p:extension:doctor /path/to/ptero-ext/extensions/node-capacity
php artisan p:extension:pack /path/to/ptero-ext/extensions/node-capacity --output=/path/to/ptero-ext/artifacts/moonrise-node-capacity-1.0.1.pteroext
zip -j /path/to/ptero-ext/artifacts/moonrise-node-capacity-1.0.1.pteroext /path/to/ptero-ext/LICENSE
```
