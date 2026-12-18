import { InteractionContextType, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { ensureCanModerate, modLog } from '../../lib/moderation.js';

export default {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a user')
    .addUserOption((o) => o.setName('user').setDescription('User to ban').setRequired(true))
    .addStringOption((o) => o.setName('reason').setDescription('Reason').setMaxLength(400))
    .addIntegerOption((o) =>
      o
        .setName('delete_days')
        .setDescription('Delete their messages from the last N days')
        .setMinValue(0)
        .setMaxValue(7),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setContexts(InteractionContextType.Guild),
  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const member = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') ?? 'No reason given';
    const days = interaction.options.getInteger('delete_days') ?? 0;

    if (member && !(await ensureCanModerate(interaction, member))) return;

    if (member) {
      await user.send(`You were banned from **${interaction.guild.name}**: ${reason}`).catch(() => {});
    }
    await interaction.guild.members.ban(user, {
      reason: `${interaction.user.tag}: ${reason}`,
      deleteMessageSeconds: days * 86400,
    });
    await interaction.reply(`**${user.tag}** was banned. Reason: ${reason}`);
    await modLog(interaction, { action: 'Ban', target: user, reason });
  },
};
