# Voice Anchor

A Discord persistent voice bot built with TypeScript and Node.js. It joins a voice channel with `/connect` and stays parked there indefinitely—even if everyone else disconnects—until you run `/disconnect`.

## Features

- `/connect <channel>` — Join a voice or stage channel and stay connected.
- `/disconnect` — Leave the current voice channel.
- Auto-reconnect on brief Discord voice drops.
- Guild-scoped slash commands (instant registration) via `GUILD_ID`.
- Strict TypeScript, ESLint, and Prettier enforced.

## Requirements

- Node.js v18 or newer
- pnpm (recommended) or npm
- A Discord account with Administrator/Manage Server permissions on a server

## Quick Start

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Copy the example environment file and fill in your values:

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set `DISCORD_TOKEN`, `CLIENT_ID`, and optionally `GUILD_ID`.

3. Create the bot in the Discord Developer Portal:

   - Create a new application at https://discord.com/developers/applications
   - Copy the **Application ID** → `CLIENT_ID`
   - Go to **Bot** → reset/copy the **Token** → `DISCORD_TOKEN`
   - Go to **OAuth2 → URL Generator**, select scopes `bot` + `applications.commands`, and permissions `View Channels` + `Connect`
   - Use the generated URL to invite the bot to your server

4. Get your server ID (optional): enable **Developer Mode** in Discord, right-click your server icon, and copy **Server ID** → `GUILD_ID`.

   - **With `GUILD_ID`**: Slash commands appear instantly in that one server.
   - **Without `GUILD_ID`**: Commands register globally across all servers (can take up to 1 hour). When the bot joins a **new** server, commands register automatically and appear immediately (via the `guildCreate` event), so you don't need to wait.

5. Run the bot:

   ```bash
   pnpm start
   ```

   Then use `/connect` and `/disconnect` in any text channel of your server.

## Scripts

| Script | Description |
|--------|-------------|
| `pnpm start` | Run the bot with ts-node (development) |
| `pnpm build` | Compile TypeScript to `dist/` |
| `pnpm start:prod` | Run the compiled bot from `dist/` |
| `pnpm typecheck` | Run `tsc --noEmit` for type safety |
| `pnpm lint` | Run ESLint on `src/` |
| `pnpm lint:fix` | Auto-fix lint issues |
| `pnpm format` | Format source with Prettier |
| `pnpm format:check` | Check Prettier formatting |

## Keeping the Bot Online

The bot stays online only while `pnpm start` is running. For 24/7 uptime, build and run with a process manager such as pm2 on an always-on machine or VPS:

```bash
pnpm build
npm install -g pm2
pm2 start dist/index.js --name voice-anchor
```

## Project Structure

```
Voice Anchor/
├── src/
│   └── index.ts          # Bot entry point (slash commands + voice logic)
├── .env                  # Your secrets (create from .env.example, not committed)
├── .env.example          # Example environment variables
├── .gitignore
├── .prettierrc           # Prettier configuration (4 spaces)
├── eslint.config.js      # ESLint flat config
├── tsconfig.json         # TypeScript configuration
├── package.json
├── pnpm-lock.yaml
├── README.md
├── agent.md              # AI agent working notes
└── project.md            # Technical design and extending guide
```

## License

ISC