# project.md

## Voice Anchor — Technical Design

### Overview

Voice Anchor is a minimal, persistent Discord voice bot. Its sole responsibility is to join a voice or stage channel in response to `/connect`, remain connected indefinitely (even after all other members leave), and leave only on `/disconnect`.

It is implemented in TypeScript with strict type checking, using discord.js v14 for the Discord API and `@discordjs/voice` for voice connection management.

### Architecture

```
Discord Gateway (discord.js Client)
│
├── ClientReady
│   └── registerCommands() — PUT slash commands via REST v10
│       └── Guild-scoped (GUILD_ID) or global registration
│
└── InteractionCreate
    ├── /connect <channel>
    │   └── joinVoiceChannel(...)
    │       └── VoiceConnection parks in channel
    │           └── on Disconnected → auto-reconnect (entersState race, 5s)
    │
    └── /disconnect
        └── getVoiceConnection(guildId)?.destroy()
```

### Key Components

#### 1. Command Registration (`registerCommands`)

Uses discord.js `REST` (version 10) to `PUT` the slash command payload. Two modes:

- **Guild-scoped** (when `GUILD_ID` is set): `Routes.applicationGuildCommands(clientId, guildId)`. Commands appear in that server immediately after restart.
- **Global** (when `GUILD_ID` is unset): `Routes.applicationCommands(clientId)`. Can take up to 1 hour to propagate to all servers.

#### 2. `/connect`

Validates the selected channel is a voice or stage channel (`GuildVoice` / `GuildStageVoice`), then calls `joinVoiceChannel` with `selfDeaf: true` and `selfMute: true`. A `Disconnected` event handler attempts recovery by racing `entersState(connection, Signalling, 5000)` against `entersState(connection, Connecting, 5000)`; if neither resolves, the connection is destroyed.

#### 3. `/disconnect`

Retrieves the connection via `getVoiceConnection(guildId)` and calls `connection.destroy()`. Replies ephemerally if no connection exists.

### Intents

- `GatewayIntentBits.Guilds` — access to guilds and slash commands.
- `GatewayIntentBits.GuildVoiceStates` — voice state tracking required for voice connections.

### Type Safety

- `tsconfig.json`: `strict`, `noImplicitAny`, `strictNullChecks`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `noImplicitReturns`.
- ESLint enforces `@typescript-eslint/no-explicit-any` (no `any` types), consistent type definitions (`interface`), and 4-space indentation.
- Environment variables are validated at startup; missing `DISCORD_TOKEN` or `CLIENT_ID` causes `process.exit(1)`.

### Project Files

| File | Purpose |
|------|---------|
| `src/index.ts` | Bot entry point: commands, voice connection, interaction handler |
| `tsconfig.json` | TypeScript compiler options (CommonJS, strict, src → dist) |
| `.env` | Runtime secrets (not committed) |
| `.env.example` | Committed template for required environment variables |
| `.gitignore` | Ignores `node_modules/`, `dist/`, `.env`, logs |
| `.prettierrc` | Prettier: 4 spaces, single quotes, trailing commas, LF |
| `eslint.config.js` | ESLint flat config with `@typescript-eslint` + Prettier compatibility |
| `package.json` | Scripts: start, build, typecheck, lint, format |
| `pnpm-lock.yaml` | Locked dependency tree |

### How to Add More Commands

1. **Define the command builder.** Add a new `SlashCommandBuilder` to the `commands` array at the top of `src/index.ts`:

   ```typescript
   new SlashCommandBuilder()
       .setName('status')
       .setDescription('Show the bot\'s current voice connection status.'),
   ```

   Add options as needed with `.addStringOption`, `.addChannelOption`, etc., and call `.setRequired(true)` for mandatory input.

2. **Map to JSON.** The `commands` array is already mapped with `.map((command) => command.toJSON())`, so any new builder is included automatically.

3. **Add a handler branch.** Inside the `Events.InteractionCreate` listener, add a new `if (interaction.commandName === 'name')` block before the final `return`:

   ```typescript
   if (interaction.commandName === 'status') {
       const connection = getVoiceConnection(interaction.guild!.id);
       if (!connection) {
           await interaction.reply({ content: 'Not connected to a voice channel.', ephemeral: true });
           return;
       }
       await interaction.reply(`Connected in guild ${connection.joinConfig.guildId}.`);
       return;
   }
   ```

4. **Restart the bot.** `ClientReady` re-runs `registerCommands()`, so the new command is registered immediately (guild-scoped) or within up to an hour (global).

5. **Verify.** Run `pnpm typecheck`, `pnpm lint`, and `pnpm format:check` before committing.

### Voice Connection Notes

- `getVoiceConnection(guildId)` returns `VoiceConnection | undefined`. Always check for `undefined` before calling methods.
- `joinVoiceChannel` does not await readiness; the connection is managed asynchronously by `@discordjs/voice`.
- `connection.destroy()` cleanly closes the WebSocket and UDP socket. Always call it on disconnect to avoid orphaned connections.

### Deployment

For 24/7 operation:

```bash
pnpm build
npm install -g pm2
pm2 start dist/index.js --name voice-anchor
```

Set `DISCORD_TOKEN`, `CLIENT_ID`, and `GUILD_ID` in the environment on the deployment host.

### Security

- `DISCORD_TOKEN` grants full control of the bot. Never commit or share it.
- The bot requests only `View Channels` and `Connect` permissions—no message content or administrative privileges.
- Both `selfDeaf` and `selfMute` are enabled, so the bot neither sends nor receives audio.
