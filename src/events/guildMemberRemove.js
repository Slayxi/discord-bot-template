import { Events } from 'discord.js';
import { config } from '../config.js';

export default {
  name: Events.GuildMemberRemove,
  async execute(member) {
    if (!config.welcomeChannelId) return;
    const channel = await member.guild.channels.fetch(config.welcomeChannelId).catch(() => null);
    if (!channel?.isTextBased()) return;
    await channel.send(`**${member.user.tag}** left the server.`).catch(() => {});
  },
};
