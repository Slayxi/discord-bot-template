import { EmbedBuilder, MessageFlags } from 'discord.js';
import { config } from '../config.js';

export async function ensureCanModerate(interaction, target) {
  const fail = (content) => interaction.reply({ content, flags: MessageFlags.Ephemeral }).then(() => false);

  if (!target) return fail('That user is not on this server.');
  if (target.id === interaction.user.id) return fail('You cannot do that to yourself.');
  if (target.id === interaction.client.user.id) return fail('Nice try.');
  if (target.id === interaction.guild.ownerId) return fail('The server owner cannot be moderated.');

  const me = interaction.guild.members.me;
  if (target.roles.highest.position >= me.roles.highest.position) {
    return fail('That member has a role higher than or equal to mine.');
  }
  if (
    interaction.user.id !== interaction.guild.ownerId &&
    target.roles.highest.position >= interaction.member.roles.highest.position
  ) {
    return fail('That member has a role higher than or equal to yours.');
  }
  return true;
}

export async function modLog(interaction, { action, target, reason, color = 0xed4245, extra = [] }) {
  if (!config.modLogChannelId) return;
  const channel = await interaction.guild.channels.fetch(config.modLogChannelId).catch(() => null);
  if (!channel?.isTextBased()) return;

  const embed = new EmbedBuilder()
    .setTitle(action)
    .setColor(color)
    .addFields(
      { name: 'User', value: `${target} (${target.id})`, inline: true },
      { name: 'Moderator', value: `${interaction.user}`, inline: true },
      { name: 'Reason', value: reason },
      ...extra,
    )
    .setTimestamp();

  await channel.send({ embeds: [embed] }).catch(() => {});
}
