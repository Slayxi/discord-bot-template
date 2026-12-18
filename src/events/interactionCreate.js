import { Collection, Events, MessageFlags } from 'discord.js';

const DEFAULT_COOLDOWN = 3;

function checkCooldown(client, command, userId) {
  const { cooldowns } = client;
  if (!cooldowns.has(command.data.name)) cooldowns.set(command.data.name, new Collection());

  const timestamps = cooldowns.get(command.data.name);
  const duration = (command.cooldown ?? DEFAULT_COOLDOWN) * 1000;
  const now = Date.now();
  const expires = (timestamps.get(userId) ?? 0) + duration;

  if (now < expires) return Math.ceil(expires / 1000);
  timestamps.set(userId, now);
  setTimeout(() => timestamps.delete(userId), duration);
  return 0;
}

async function reply(interaction, content) {
  const payload = { content, flags: MessageFlags.Ephemeral };
  if (interaction.replied || interaction.deferred) await interaction.followUp(payload);
  else await interaction.reply(payload);
}

export default {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    const until = checkCooldown(client, command, interaction.user.id);
    if (until) {
      await reply(interaction, `Slow down, you can use \`/${command.data.name}\` again <t:${until}:R>.`);
      return;
    }

    try {
      await command.execute(interaction, client);
    } catch (error) {
      console.error(`Error in /${interaction.commandName}:`, error);
      await reply(interaction, 'Something went wrong while running this command.').catch(() => {});
    }
  },
};
