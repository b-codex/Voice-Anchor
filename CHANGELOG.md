# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed
- **Memory leak: orphaned voice connections** — `/connect` now destroys any existing voice connection for the guild before creating a new one, preventing orphaned connections and duplicate `Disconnected` event listeners from accumulating on repeated connects
- **Memory leak: guild removal cleanup** — added `guildDelete` event listener that destroys the voice connection when the bot is kicked or removed from a server, preventing lingering connections in servers the bot is no longer in

## [1.0.0] - 2026-12-11

### Added
- Persistent Discord voice bot that joins a voice channel with `/connect` and stays indefinitely until `/disconnect`
- Auto-reconnect on brief Discord voice drops (`VoiceConnectionStatus.Disconnected` → `entersState` race, 5s)
- Guild-scoped slash command registration via `GUILD_ID` for instant command availability
- `guildCreate` event listener: commands register instantly when the bot joins a new server (no more waiting up to 1 hour for global commands)
- Permission check before joining: replies `"I do not have permission to connect to that voice channel."` if the bot lacks `Connect` permission in the target channel
- `deferReply` / `editReply` pattern so voice-connection readiness (up to 10s) doesn't expire the Discord interaction (3s limit)
- Bot presence/status: Listening to `ah ah ah ah staying alive. staying alive..`
- Strict TypeScript configuration (`strict`, `noImplicitAny`, `strictNullChecks`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `noImplicitReturns`)
- ESLint flat config with `@typescript-eslint` rules (`no-explicit-any`, 4-space indentation, single quotes, semicolons, trailing commas)
- Prettier configuration (4 spaces, single quotes, trailing commas, LF line endings)
- `pnpm` as package manager with locked `pnpm-lock.yaml`

### Scripts
- `pnpm start` — run bot with `nodemon` + `ts-node` (auto-restarts on file changes)
- `pnpm build` — compile TypeScript to `dist/`
- `pnpm start:prod` — run compiled bot from `dist/`
- `pnpm typecheck` — `tsc --noEmit`
- `pnpm lint` — ESLint on `src/`
- `pnpm lint:fix` — ESLint auto-fix
- `pnpm format` — Prettier format
- `pnpm format:check` — Prettier check

### Requirements
- Node.js v18 or newer
- pnpm
- Discord account with Administrator/Manage Server permissions
- Bot token and Application ID from Discord Developer Portal
