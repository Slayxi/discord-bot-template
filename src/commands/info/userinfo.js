import { EmbedBuilder, SlashCommandBuilder } from 'discord.js';

const ts = (date) => `<t:${Math.floor(date.getTime() / 1000)}:D> (<t:${Math.floor(date.getTime() / 1000)}:R>)`;

export default {
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Show information about a user')
    .addUserOption((o) => o.setName('user').setDescription('User (defaults to you)')),
  async execute(interaction) {
    const user = await (interaction.options.getUser('user') ?? interaction.user).fetch();
    const member = interaction.inGuild()
      ? await interaction.guild.members.fetch(user.id).catch(() => null)
      : null;

    const embed = new EmbedBuilder()
      .setAuthor({ name: user.tag, iconURL: user.displayAvatarURL() })
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .setColor(member?.displayColor || user.accentColor || 0x5865f2)
      .addFields(
        { name: 'ID', value: user.id, inline: true },
        { name: 'Bot', value: user.bot ? 'Yes' : 'No', inline: true },
        { name: 'Account created', value: ts(user.createdAt) },
      );

    if (member) {
      const roles = member.roles.cache
        .filter((r) => r.id !== interaction.guild.id)
        .sort((a, b) => b.position - a.position)
        .map((r) => r.toString());
      embed.addFields(
        { name: 'Joined server', value: ts(member.joinedAt) },
        { name: `Roles (${roles.length})`, value: roles.slice(0, 20).join(' ') || 'None' },
      );
    }

    await interaction.reply({ embeds: [embed] });
  },
};
