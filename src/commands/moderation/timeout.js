import { InteractionContextType, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { ensureCanModerate, modLog } from '../../lib/moderation.js';

const UNITS = { m: 60, h: 3600, d: 86400 };
const MAX_SECONDS = 28 * 86400;

export function parseDuration(text) {
  const match = /^(\d+)\s*([mhd])$/i.exec(text.trim());
  if (!match) return null;
  const seconds = Number(match[1]) * UNITS[match[2].toLowerCase()];
  return seconds > 0 && seconds <= MAX_SECONDS ? seconds : null;
}

export default {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Time out a member, or lift a timeout')
    .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true))
    .addStringOption((o) => o.setName('duration').setDescription('e.g. 10m, 2h, 7d (max 28d). Leave empty to lift'))
    .addStringOption((o) => o.setName('reason').setDescription('Reason').setMaxLength(400))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .setContexts(InteractionContextType.Guild),
  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const durationText = interaction.options.getString('duration');
    const reason = interaction.options.getString('reason') ?? 'No reason given';
    if (!(await ensureCanModerate(interaction, target))) return;

    if (!durationText) {
      await target.timeout(null, `${interaction.user.tag}: ${reason}`);
      await interaction.reply(`Timeout lifted for **${target.user.tag}**.`);
      await modLog(interaction, { action: 'Timeout lifted', target: target.user, reason, color: 0x57f287 });
      return;
    }

    const seconds = parseDuration(durationText);
    if (!seconds) {
      await interaction.reply({ content: 'Invalid duration. Use a number followed by m, h or d, up to 28d.', flags: MessageFlags.Ephemeral });
      return;
    }

    await target.timeout(seconds * 1000, `${interaction.user.tag}: ${reason}`);
    const until = Math.floor(Date.now() / 1000) + seconds;
    await interaction.reply(`**${target.user.tag}** is timed out until <t:${until}:f>. Reason: ${reason}`);
    await modLog(interaction, {
      action: 'Timeout',
      target: target.user,
      reason,
      color: 0xfee75c,
      extra: [{ name: 'Until', value: `<t:${until}:f>` }],
    });
  },
};
