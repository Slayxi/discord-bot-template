process.env.SKIP_ENV_CHECK = '1';

const { loadCommands, loadModules } = await import('../src/lib/loader.js');

const commands = await loadCommands();
const names = new Set();
for (const command of commands) {
  const json = command.data.toJSON();
  if (names.has(json.name)) throw new Error(`Duplicate command name: ${json.name}`);
  names.add(json.name);
}

const events = await loadModules('events');
for (const event of events) {
  if (!event.name || typeof event.execute !== 'function') throw new Error(`${event.file} is not a valid event`);
}

console.log(`OK: ${commands.length} commands, ${events.length} events`);
