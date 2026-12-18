import { EmbedBuilder, MessageFlags, SlashCommandBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder().setName('help').setDescription('List every command'),
  async execute(interaction, client) {
    const lines = [...client.commands.values()]
      .sort((a, b) => a.data.name.localeCompare(b.data.name))
      .map((command) => `\`/${command.data.name}\` ${command.data.description}`);

    const embed = new EmbedBuilder()
      .setTitle('Commands')
      .setColor(0x5865f2)
      .setDescription(lines.join('\n'));

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
