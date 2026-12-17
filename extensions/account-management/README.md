# Moonrise Account Management

Choose the names and welcome email greeting that Pterodactyl Panel 2.0 uses when a server invitation creates an account. Inviting an existing user leaves their profile alone. Accounts created directly by administrators or through the user API keep their supplied names and normal welcome emails.

## Install

1. Open **Admin → Extensions → Install** and upload `moonrise-account-management-1.0.0.pteroext`.
2. Select **Enable after install** and reload the panel.
3. Open **Settings** on the **Moonrise Account Management** card.

The panel restarts its queue workers on extension changes. Keep the queue worker supervised so it starts again and can process invitation emails.

## Settings

| Setting | Default | Effect |
| --- | --- | --- |
| Use custom subuser names | On | Turn off to keep Pterodactyl's default names. |
| Default first name | Moonrise | First name for new invited accounts. |
| Default last name | User | Last name for new invited accounts. |
| Welcome email greeting | Welcome to Moonrise! | Replaces the opening line of the account setup email. Clear this field for the standard personalized greeting. |
| Ask new subusers for their names | Off | Offer a one-time name form on the dashboard and account overview. |

Names are required and each field accepts up to 191 characters. The greeting is plain text, up to 191 characters. The original password setup link, username, email address and delivery settings stay intact. The extension sends no extra email.

The profile prompt is optional. Only users invited while the switch is on can complete it. They can still use their servers before saving. The form accepts only the signed-in user's first and last names and disappears after saving or if their names no longer match the invitation defaults. Root administrators never see the prompt. Turning it off hides outstanding prompts until it is turned back on.

The extension uses Pterodactyl's action wrappers and extension settings store. It adds no tables and requires no panel file edits. Disable it to return to the panel's normal invitation flow. Names already saved on accounts stay in place.

## Build and package

Follow the [repository setup](../../README.md#build-from-source) for the v2.0.0 SDK. Run these commands from the repository root with a configured Panel checkout at `.panel`.

```sh
npm run typecheck --workspace moonrise-account-management
npm run build --workspace moonrise-account-management
src="$PWD/extensions/account-management"
out="$PWD/artifacts/moonrise-account-management-1.0.0.pteroext"
(cd .panel && php artisan p:extension:doctor "$src" && php artisan p:extension:pack "$src" --output="$out")
zip -j "$out" LICENSE
```

## Verify

Use a disposable, freshly seeded Panel v2.0.0 installation with Composer development dependencies and a database name containing `test`. Install and enable the package with its default settings. From the Panel directory, run the integration script with the path to this workspace.

```sh
APP_ENV=testing MAIL_MAILER=array QUEUE_CONNECTION=sync php /path/to/extensions/account-management/tests/integration.php
```

The test exercises the installed package, renders queued account emails in memory and rolls back its database changes. It covers invitations, existing users, ordinary account creation, admin configuration, session permissions and one-time profile updates.
