import { ActivityType, Events } from 'discord.js';

export default {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    client.user.setActivity('/help', { type: ActivityType.Listening });
    console.log(`Logged in as ${client.user.tag} on ${client.guilds.cache.size} servers.`);
  },
};
