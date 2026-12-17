# Moonrise Theme

A Pterodactyl Panel 2.0 theme based on [Moonrise Docs](https://docs.moonrise.gg/). It extends Classic and includes the Moonrise crescent mark. The interface uses Clarity City for headings and body text, with Geist Mono for the console and code.

![Moonrise server console showing live output, power controls and the command field](https://cdn.moonrise.gg/api/cdn/download/images/moonrise-servers-docs-console.png)

## Install and preview

1. Upload `moonrise-theme-1.0.2.pteroext` under **Admin → Extensions → Install** and enable it.
2. Open **Admin → Themes** and choose **Preview for me** on Moonrise Theme.
3. Check the dashboard, server console and your extension screens. Activate the theme to make it the panel default.

## Navigation and settings

The theme starts in dark mode. Use the sun, moon or monitor to choose light, dark or the device setting. On phones, open **Menu** to access the sidebar. Select your username or avatar to open your account. The adjacent sign-out button ends your session.

The panel name comes from the site settings. Under **Admin → Themes**, you can replace the mark with a square logo and hide the **Documentation** link. The mark falls back to the panel logo, then the Moonrise crescent. The sidebar and sign-in page open the latest published [Moonrise Servers documentation](https://docs.moonrise.gg/docs/moonrise-servers) in a new tab.

## Switch back to Classic

To roll back, activate Classic under **Admin → Themes** or run `php artisan p:theme:reset` from the panel directory. The theme has no database migrations and requires no edits to core panel files.

## Build and package

Follow the [repository setup](../../README.md#build-from-source) and [packaging prerequisites](../../README.md#create-installable-packages), then run from the repository root.

```sh
npm run package -- moonrise-theme
```

## Verify

The SDK test runtime needs the panel’s own JavaScript dependencies. Build it once after fetching or updating the SDK.

```sh
npm run sdk:prepare
npm test --workspace moonrise-theme
```

The tests render the actual SDK views with fixture data and check slot preservation, account navigation, mobile menu keyboard handling, authentication fields, usage limits and console states.

The theme works on its own. To check interactions with the [six extensions](../../README.md#extensions), install them in a disposable panel. Use sample accounts and keep mail local.

| Extension | Check |
| --- | --- |
| Account Management | Enable the prompt, invite a new user and save their name. Check the form disappears from both the dashboard and account page. |
| Hosting Check-ins | Open a check-in as staff, check the console banner, respond as the owner and close it as staff. |
| Resource Requests | Submit a request as an owner and review it in Admin. Check the decision appears on the owner screen. |
| Node Capacity | Open Admin, check the node table and refresh it. |
| Panel Alerts | Check a disabled alert stays hidden, enable it, check the login and dashboard banners, then disable it. |
| Panel Optimizations | Verify the configured page fade and polling flags on the document root. |

## Fonts

[Clarity City](resources/ClarityCity-LICENSE.txt) and [Geist Mono](resources/GeistMono-LICENSE.txt) are distributed under their respective SIL Open Font Licenses. The package includes both notices.
