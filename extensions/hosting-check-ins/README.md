# Moonrise Hosting Check-ins

Ask the owner of a hosted container whether they still need it. Staff open check-ins as needed and review responses in the Panel.

## Install and use

1. Install and enable the package under **Admin → Extensions**, then reload your browser tab.
2. Open **Admin → Hosting Check-ins**, select a server, and choose how many days the owner has to reply.
3. The owner sees a prompt on their server console and can answer **Still needed** or **Ready to release** in the server's **Hosting Check-ins** tab.
4. Review open, overdue, and answered check-ins in the admin queue. Close a check-in once you've followed up. Late replies are accepted while the check-in is open and the owner can access the server.

Check-ins are opened by staff while a server is accessible to its owner. A missing reply or a release response does not stop, suspend, or delete a container. If ownership changes, close the old check-in before opening one for the new owner.

If enabling version 1.0.0 failed on MySQL or MariaDB, upload version 1.0.3 through **Admin → Extensions → Install**, confirm the replacement, then enable it. The updated migration can complete if the first attempt left the table in place.

## Build and package

Follow the [repository setup](../../README.md#build-from-source) and [packaging prerequisites](../../README.md#create-installable-packages), then run from the repository root.

```sh
npm run package -- moonrise-hosting-check-ins
```
