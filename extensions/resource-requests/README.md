# Moonrise Resource Requests

Give hosted server owners a way to ask Moonrise staff for a change to their RAM, disk, or port allocation limit.

## Install and use

1. Install and enable the package under **Admin → Extensions**, then reload your browser tab.
2. The server owner opens **Resource Requests** on their server. They enter the requested totals and a reason. Each server owner can have one pending request per server.
3. Root admins open **Admin → Resource Requests** to compare requested values with current ones and approve or decline. An optional staff note appears with the decision on the owner's server tab.
4. Apply approved changes separately in the Panel's server build settings.

Requests belong to the owner who submitted them. If the server changes hands, staff can decline an outstanding request from the previous owner. Approval records the staff decision and leaves infrastructure settings to staff.

## Build and package

Follow the [repository setup](../../README.md#build-from-source) and [packaging prerequisites](../../README.md#create-installable-packages), then run from the repository root.

```sh
npm run package -- moonrise-resource-requests
```
