import { ChannelType, EmbedBuilder, InteractionContextType, SlashCommandBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Show information about this server')
    .setContexts(InteractionContextType.Guild),
  async execute(interaction) {
    const guild = await interaction.guild.fetch();
    const channels = guild.channels.cache;
    const created = Math.floor(guild.createdTimestamp / 1000);

    const embed = new EmbedBuilder()
      .setTitle(guild.name)
      .setThumbnail(guild.iconURL({ size: 256 }))
      .setColor(0x5865f2)
      .addFields(
        { name: 'Owner', value: `<@${guild.ownerId}>`, inline: true },
        { name: 'Members', value: `${guild.memberCount}`, inline: true },
        { name: 'Roles', value: `${guild.roles.cache.size - 1}`, inline: true },
        {
          name: 'Channels',
          value: `${channels.filter((c) => c.type === ChannelType.GuildText).size} text, ${channels.filter((c) => c.type === ChannelType.GuildVoice).size} voice`,
          inline: true,
        },
        { name: 'Boosts', value: `${guild.premiumSubscriptionCount ?? 0} (tier ${guild.premiumTier})`, inline: true },
        { name: 'Created', value: `<t:${created}:D> (<t:${created}:R>)` },
      )
      .setFooter({ text: `ID ${guild.id}` });

    await interaction.reply({ embeds: [embed] });
  },
};
