import 'dotenv/config';
import {
    ActivityType,
    ChannelType,
    Client,
    Events,
    GatewayIntentBits,
    PermissionsBitField,
    REST,
    Routes,
    SlashCommandBuilder,
} from 'discord.js';
import {
    VoiceConnectionStatus,
    entersState,
    getVoiceConnection,
    joinVoiceChannel,
} from '@discordjs/voice';

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

if (!token || !clientId) {
    console.error('Error: DISCORD_TOKEN and CLIENT_ID must be set in your .env file.');
    process.exit(1);
}

const commands = [
    new SlashCommandBuilder()
        .setName('connect')
        .setDescription('Join a voice channel and stay connected.')
        .addChannelOption((option) =>
            option
                .setName('channel')
                .setDescription('The voice channel to join')
                .addChannelTypes(ChannelType.GuildVoice, ChannelType.GuildStageVoice)
                .setRequired(true),
        ),
    new SlashCommandBuilder()
        .setName('disconnect')
        .setDescription('Leave the current voice channel.'),
].map((command) => command.toJSON());

const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates],
});

async function registerCommands(targetGuildId?: string): Promise<void> {
    const rest = new REST({ version: '10' }).setToken(token!);

    if (targetGuildId) {
        await rest.put(Routes.applicationGuildCommands(clientId!, targetGuildId), {
            body: commands,
        });
        console.log(`Slash commands registered for server ${targetGuildId}.`);
        return;
    }

    if (guildId) {
        await rest.put(Routes.applicationGuildCommands(clientId!, guildId!), {
            body: commands,
        });
        console.log(`Slash commands registered for server ${guildId}.`);
    } else {
        await rest.put(Routes.applicationCommands(clientId!), {
            body: commands,
        });
        console.log('Global slash commands registered (may take up to 1 hour to appear).');
    }
}

client.once(Events.ClientReady, async (readyClient) => {
    console.log(`Logged in as ${readyClient.user.tag}`);

    try {
        await registerCommands();
    } catch (error) {
        console.error('Failed to register slash commands:', error);
    }

    await readyClient.user.setPresence({
        activities: [
            // {
            //     name: 'ah ah ah ah staying alive. staying alive..',
            //     type: ActivityType.Listening,
            // },
            {
                name: 'most likely sleeping 💤💤💤',
                type: ActivityType.Watching,
            },
        ],
        status: 'dnd',
    });
});

client.on(Events.GuildCreate, async (guild) => {
    console.log(`Joined new server: ${guild.name} (${guild.id})`);
    try {
        await registerCommands(guild.id);
        console.log(`Slash commands registered instantly for ${guild.name}.`);
    } catch (error) {
        console.error(`Failed to register commands for ${guild.id}:`, error);
    }
});

client.on(Events.GuildDelete, (guild) => {
    console.log(`Left or was removed from server: ${guild.name} (${guild.id})`);
    const connection = getVoiceConnection(guild.id);
    if (connection) {
        connection.destroy();
        console.log(`Destroyed voice connection for ${guild.id}.`);
    }
});

client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    if (!interaction.guild) {
        await interaction.reply({
            content: 'This command can only be used inside a server.',
        });
        return;
    }

    if (interaction.commandName === 'connect') {
        const channel = interaction.options.getChannel('channel', true);

        if (
            channel.type !== ChannelType.GuildVoice &&
            channel.type !== ChannelType.GuildStageVoice
        ) {
            await interaction.reply({
                content: 'Please select a voice channel or stage channel.',
            });
            return;
        }

        await interaction.deferReply();

        const member = interaction.guild.members.me;
        const hasPermission = member
            ? member.permissionsIn(channel.id).has(PermissionsBitField.Flags.Connect)
            : false;

        if (!hasPermission) {
            await interaction.editReply({
                content: 'I do not have permission to connect to that voice channel.',
            });
            return;
        }

        // Destroy any existing connection for this guild before creating a new one.
        // Prevents orphaned voice connections and duplicate event listeners.
        const existing = getVoiceConnection(interaction.guild.id);
        if (existing) {
            existing.destroy();
        }

        joinVoiceChannel({
            channelId: channel.id,
            guildId: interaction.guild.id,
            adapterCreator: interaction.guild.voiceAdapterCreator,
            selfDeaf: true,
            selfMute: true,
        });

        const connection = getVoiceConnection(interaction.guild.id);

        if (!connection) {
            await interaction.editReply({
                content: 'I do not have permission to connect to that voice channel.',
            });
            return;
        }

        try {
            await entersState(connection, VoiceConnectionStatus.Ready, 10_000);
            await interaction.editReply(`Connected to <#${channel.id}>. Don't be too loud cuz I'm sleeping 😴😏`);
        } catch {
            await interaction.editReply({
                content: 'I do not have permission to connect to that voice channel.',
            });
            connection.destroy();
        }
        return;
    }

    if (interaction.commandName === 'disconnect') {
        const connection = getVoiceConnection(interaction.guild.id);

        if (!connection) {
            await interaction.reply({
                content: 'I am not connected to any voice channel right now.',
            });
            return;
        }

        connection.destroy();
        await interaction.reply('Disconnected from the voice channel.');
        return;
    }
});

client.login(token);
