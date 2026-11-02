# Telly

CS 147L final project · Autumn 2026

Built from the official course starter using **Expo SDK 58**, **React Native**, **TypeScript**, and **Expo Router**. The repository currently contains the starter app; project features are still to be implemented.

## Quick start

Use **Node.js 22.23.3** (specified in `.nvmrc`) and npm.

```sh
git clone git@github.com:cs147L-26au/telly.git
cd telly
npm ci
npm start
```

Install an SDK 58-compatible version of Expo Go on your phone, keep it on the same Wi-Fi as your computer, and scan the QR code. If the network blocks the connection, use:

```sh
npm run start:tunnel
```

## Project structure

```text
src/app/
  _layout.tsx       Navigation layout
  index.tsx         Initial screen
assets/             App icon and splash artwork
app.json            Expo configuration
eas.json           Development and preview build profiles
```

Keep reusable components, helpers, and API/database code outside `src/app/`.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm start` | Run with Expo Go |
| `npm run start:dev` | Run with an installed development build |
| `npm run typecheck` | Check TypeScript |
| `npx expo install --check` | Check dependency compatibility |
| `npx expo-doctor@latest` | Check project configuration |

## Course builds

**Wait for the teaching team's configuration commit before creating EAS builds.** The current app identifiers are starter placeholders. The team will configure the group's identifiers, Expo owner, and EAS project.

After configuration, the designated build leader can follow the [development and preview build guide](docs/BUILD-SETUP.md). It also covers iOS device registration, simulators, and replacing the starter icon and splash screen.

## Environment variables

Store required API keys and configuration in a local `.env` file. It is ignored by Git. Document variable names in a secret-free `.env.example` when integrations are added, and provide the actual `.env` privately with the course submission. Never commit passwords or signing credentials.
