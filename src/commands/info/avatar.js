import { EmbedBuilder, SlashCommandBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription("Show a user's avatar in full size")
    .addUserOption((o) => o.setName('user').setDescription('User (defaults to you)')),
  async execute(interaction) {
    const user = interaction.options.getUser('user') ?? interaction.user;
    const url = user.displayAvatarURL({ size: 4096 });
    const embed = new EmbedBuilder()
      .setTitle(user.tag)
      .setURL(url)
      .setImage(url)
      .setColor(0x5865f2);
    await interaction.reply({ embeds: [embed] });
  },
};
