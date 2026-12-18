import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return walk(path);
      return entry.name.endsWith('.js') ? [path] : [];
    }),
  );
  return files.flat();
}

export async function loadModules(folder) {
  const files = await walk(join(root, folder));
  const modules = [];
  for (const file of files) {
    const mod = await import(pathToFileURL(file).href);
    modules.push({ file, ...mod.default });
  }
  return modules;
}

export async function loadCommands() {
  const commands = await loadModules('commands');
  for (const command of commands) {
    if (!command.data || typeof command.execute !== 'function') {
      throw new Error(`${command.file} must export default { data, execute }`);
    }
  }
  return commands;
}
