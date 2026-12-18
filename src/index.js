import { Client, Collection, GatewayIntentBits, Partials } from 'discord.js';
import { config } from './config.js';
import { loadCommands, loadModules } from './lib/loader.js';

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers],
  partials: [Partials.GuildMember],
});

client.commands = new Collection();
client.cooldowns = new Collection();

for (const command of await loadCommands()) {
  client.commands.set(command.data.name, command);
}

for (const event of await loadModules('events')) {
  const handler = (...args) => event.execute(...args, client);
  if (event.once) client.once(event.name, handler);
  else client.on(event.name, handler);
}

process.on('unhandledRejection', (error) => console.error('Unhandled rejection:', error));

await client.login(config.token);
