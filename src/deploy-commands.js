import { REST, Routes } from 'discord.js';
import { config } from './config.js';
import { loadCommands } from './lib/loader.js';

const body = (await loadCommands()).map((command) => command.data.toJSON());
const rest = new REST().setToken(config.token);

const route = config.guildId
  ? Routes.applicationGuildCommands(config.clientId, config.guildId)
  : Routes.applicationCommands(config.clientId);

const result = await rest.put(route, { body });
console.log(`Registered ${result.length} commands ${config.guildId ? `in guild ${config.guildId}` : 'globally'}.`);
