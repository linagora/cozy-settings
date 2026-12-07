# Decisions

Append only: add new entries at the end, never edit past ones.

## 2026-11-30, [Product] The sign-up app url flag switches application accounts management

- Decision: Settings shows its own application accounts page when `settings.applicative-accounts.enabled` is set and `settings.applicative-accounts.url` is not. While the url is set, the Profile section keeps linking to the sign-up app instead.
- Decided by: Julien Ficheux, plan of [#927](https://github.com/linagora/cozy-settings/issues/927).
- Why: SaaS deployments switch from the sign-up app only once the migration of existing accounts is checked, by removing the url flag, with no new flag.
- Scope: desktop and mobile, menu, routes and Profile page.

## 2026-11-30, [UX] Identity confirmation before creating an application account

- Decision: creating an application account first asks for the instance password through the existing authentication dialog when the instance has one, and skips it otherwise. The check is client-side only.
- Decided by: Julien Ficheux, plan of [#927](https://github.com/linagora/cozy-settings/issues/927); confirmation for external SSO users is tracked in [#926](https://github.com/linagora/cozy-settings/issues/926).
- Why: the back-end has no way to check the Twake password yet (open point 3 of the [API contract](https://github.com/linagora/cozy-settings/issues/925#issuecomment-7281193450)).
- Scope: desktop and mobile, application account creation.

## 2026-11-30, [UX] "Setup Guides" opens the public user guide

- Decision: the "Setup Guides" button opens https://support.twake.app/use-application-accounts-to-sync-mail-contacts-calendars/ in a new tab, the same link for every deployment.
- Decided by: Julien Ficheux, comment on the [mockup](https://www.figma.com/design/fexd2U5qG4kZZcmWbpWZLs/AdminPanel?node-id=1111-6257).
- Why: the guide is the reference documentation of the feature.
- Scope: desktop and mobile, application accounts pages.

## 2026-12-01, [Product] The connection settings come from a Settings flag

- Decision: the "Connection settings" tab and the credentials page read the server settings from the `settings.applicative-accounts.servers` flag, set per deployment in its context features: `{ "imap": { "host", "port", "security" }, "smtp": { … }, "caldav": { "url" }, "carddav": { "url" } }`. A protocol missing from the flag has no tab.
- Decided by: Quentin Valmori, [comment on #925](https://github.com/linagora/cozy-settings/issues/925#issuecomment-7306006807).
- Why: the settings are the same for every user of a deployment, and the stack knows nothing about them.
- Scope: desktop and mobile, application accounts pages.

## 2026-12-01, [Architecture] Settings calls the applicative accounts routes of the stack directly

- Decision: Settings lists, creates and revokes the application accounts with `client.stackClient.fetchJSON` on `/settings/app-accounts`, and keeps them in its own state: no doctype, no cozy-client collection.
- Decided by: Quentin Valmori, [comment on #925](https://github.com/linagora/cozy-settings/issues/925#issuecomment-7305845734).
- Why: the accounts belong to LDAP only, and the stack routes are a thin proxy to LDAP-REST.
- Scope: desktop and mobile, application accounts pages.

## 2026-12-02, [Product] No message for an account limit

- Decision: a failed creation shows the generic error, with no message for a maximum number of accounts. Each deployment sets the LDAP-REST `--max-app-accounts` high enough.
- Decided by: Julien Ficheux, in an agent session on 2026-12-02 ([#932](https://github.com/linagora/cozy-settings/pull/932)), after decision 1.b of [#925](https://github.com/linagora/cozy-settings/issues/925#issuecomment-7272665512) (no maximum number of accounts).
- Why: LDAP-REST answers a reached limit with a `400` it shares with other errors, and the product wants no limit.
- Scope: desktop and mobile, application account creation.

## 2026-12-08, [UX] Two buttons set up an Android phone

- Decision: on an Android phone, the two steps of the mockup become two buttons: "Install Twake Sync", which opens `market://details?id=com.twake.android.sync`, then "Open Twake Sync", which opens the `davx5://` link. The same in a browser and in the Twake Workplace mobile app, with no `intent://` link.
- Decided by: Julien Ficheux, [#939](https://github.com/linagora/cozy-settings/pull/939), departing from decision 4 of [#935](https://github.com/linagora/cozy-settings/issues/935), which named an `intent://` link.
- Why: the mobile app hands every link that is not http(s) to Android, where nothing handles `intent://`, and opens https links in an in-app browser rather than in the Play Store.
- Scope: Android phones, application account creation.

## 2026-12-08, [UX] Set up a phone from the credentials page

- Decision: under the server settings of the credentials page, a block sets up a phone in two tabs, iPhone / iPad (with IMAP and SMTP, or CalDAV or CardDAV) and Android (with CalDAV or CardDAV); with one tab left, it shows without tabs. iPhone / iPad: a QR code of the profile link, with "Copy link", renewed before it expires while the page is open. Android: a QR code of the Twake Sync Google Play page, then a QR code of the `davx5://` link, without "Copy link" since it holds the password. On a phone, buttons for its own platform replace the QR codes; an iPad, seen as a Mac, gets the QR codes.
- Decided by: Julien Ficheux, decisions 3 and 4 of [#935](https://github.com/linagora/cozy-settings/issues/935).
- Why: the password exists only on this page, and typing it with the server settings on a phone is error-prone.
- Scope: desktop and mobile, application account creation.

## 2026-12-08, [Architecture] Settings builds the Twake Sync link itself

- Decision: Settings builds the `davx5://` link from the account credentials and the CalDAV server of the `settings.applicative-accounts.servers` flag, or the CardDAV one without CalDAV. The iOS profile link comes from `POST /settings/app-accounts/mobileconfig`, and the password stays in the page state only.
- Decided by: Julien Ficheux, decision 5 of [#935](https://github.com/linagora/cozy-settings/issues/935).
- Why: Twake Sync opens `davx5://` login links as they are, so the stack only needs to serve the iOS profile.
- Scope: desktop and mobile, application account creation.

## 2026-12-11, [Architecture] Build and test on Node 24

- Decision: `.nvmrc` is 24, and the CI reads it, so installs, lint, tests and the build run on Node 24.
- Decided by: Quentin Valmori (CTO), 2026-12-11.
- Why: jsdom 30 and later require Node ^22.22.2 || ^24.15.0.
- Scope: development and CI.

## 2026-12-11, [Architecture] Run the tests on jsdom 31

- Decision: Jest runs on jsdom 31 through a project environment (`test/jestLib/jsdomEnvironment.js`) built on `@jest/environment-jsdom-abstract`, instead of `jest-environment-jsdom`, which ships jsdom 26.
- Decided by: Quentin Valmori (CTO), 2026-12-11.
- Why: jsdom 31 is faster and more faithful than jsdom 26.
- Scope: tests.

## 2026-12-07, [UX] The contrast theme is labelled "High contrast mode"

- Decision: Appearance lists the `contrast` theme as "High contrast mode", between "Dark mode" and "Dynamic", in all seven languages (French: "Mode Contraste élevé").
- Decided by: the agent in a session with Camille Moussu, to be confirmed by design; the wording follows the "High contrast" label of twake-contacts-frontend.
- Why: the same theme gets the same name across the Twake apps, in the form of the other options of the list.
- Scope: desktop and mobile, Appearance page.
