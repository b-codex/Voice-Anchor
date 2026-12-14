# Voice Anchor

A Discord persistent voice bot built with TypeScript and Node.js. It joins a voice channel with `/connect` and stays parked there indefinitely—even if everyone else disconnects—until you run `/disconnect`. It can also play music from YouTube, Spotify, and SoundCloud links with a per-server queue.

## Features

- `/connect <channel>` — Join a voice or stage channel and stay connected.
- `/disconnect` — Leave the current voice channel and clear the queue.
- `/play <link>` — Play audio from a YouTube, Spotify, or SoundCloud link (source is detected automatically from the link). YouTube and Spotify playlists queue every track and auto-advance when a track ends; SoundCloud playlists play their first track only.
- `/pause` — Pause the current playback.
- `/resume` — Resume paused playback.
- `/next` — Play the next queued track.
- `/previous` — Replay the previous track.
- `/queue` — Show the now-playing track and upcoming queue.
- `/help` — Show available commands.
- Now-playing messages show track titles (Spotify/SoundCloud metadata preferred; YouTube titles cleaned of official-video suffixes) instead of links.
- Auto-reconnect on brief Discord voice drops.
- Guild-scoped slash commands (instant registration) via `GUILD_ID`.
- Strict TypeScript, ESLint, and Prettier enforced.

## Requirements

- Node.js 24.15 or newer (required by `@distube/ytdl-core`)
- pnpm (recommended) or npm
- No system FFmpeg required — audio transcoding uses the bundled `ffmpeg-static` binary (build approved in `pnpm-workspace.yaml`)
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
   - Go to **OAuth2 → URL Generator**, select scopes `bot` + `applications.commands`, and permissions `View Channels` + `Connect` + `Speak`
   - Use the generated URL to invite the bot to your server

4. Get your server ID (optional): enable **Developer Mode** in Discord, right-click your server icon, and copy **Server ID** → `GUILD_ID`.

   - **With `GUILD_ID`**: Slash commands appear instantly in that one server.
    - **Without `GUILD_ID`**: Commands register globally across all servers (can take up to 1 hour to appear). On restart, the bot clears all existing global and guild-scoped commands first, then re-registers with the latest command definitions — so command updates apply cleanly without duplicates.

5. Run the bot:

   ```bash
   pnpm start
   ```

   Then use `/connect`, followed by `/play <link>` with a YouTube, Spotify, or SoundCloud link, in any text channel of your server. Run `/help` in Discord for the full command list.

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
├── pnpm-workspace.yaml   # pnpm build approvals (ffmpeg-static)
├── README.md
├── agent.md              # AI agent working notes
└── project.md            # Technical design and extending guide
```

## License

ISC