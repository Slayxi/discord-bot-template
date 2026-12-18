import { InteractionContextType, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { ensureCanModerate, modLog } from '../../lib/moderation.js';

export default {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member')
    .addUserOption((o) => o.setName('user').setDescription('Member to kick').setRequired(true))
    .addStringOption((o) => o.setName('reason').setDescription('Reason').setMaxLength(400))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .setContexts(InteractionContextType.Guild),
  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') ?? 'No reason given';
    if (!(await ensureCanModerate(interaction, target))) return;

    await target.send(`You were kicked from **${interaction.guild.name}**: ${reason}`).catch(() => {});
    await target.kick(`${interaction.user.tag}: ${reason}`);
    await interaction.reply(`**${target.user.tag}** was kicked. Reason: ${reason}`);
    await modLog(interaction, { action: 'Kick', target: target.user, reason, color: 0xfee75c });
  },
};
