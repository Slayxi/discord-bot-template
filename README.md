# discord-bot-template

[![CI](https://github.com/Slayxi/discord-bot-template/actions/workflows/ci.yml/badge.svg)](https://github.com/Slayxi/discord-bot-template/actions/workflows/ci.yml)

Clean starting point for a Discord bot with [discord.js](https://discord.js.org) v14:
slash commands and events are picked up automatically from their folders, with cooldowns,
error handling, moderation and welcome messages already in place.

## Features

- Drop a file in `src/commands/<category>/` or `src/events/` and it is loaded at startup
- Per-user cooldowns and a friendly error reply when a command throws
- Moderation: `/kick`, `/ban`, `/timeout`, `/clear`, with role hierarchy checks and an optional mod log
- Info: `/userinfo`, `/serverinfo`, `/avatar`, `/ping`, `/help`
- Join and leave messages
- `npm run check` validates every command and event without a token (runs in CI)
- Dockerfile

## Setup

1. Create an application at <https://discord.com/developers/applications>, add a bot and copy its token.
2. Under **Bot**, enable the **Server Members Intent** (needed for welcome messages).
3. Invite the bot with the `bot` and `applications.commands` scopes.
4. Install and configure:

```
npm install
cp .env.example .env
```

| Variable | Required | Description |
|---|---|---|
| `DISCORD_TOKEN` | yes | Bot token |
| `CLIENT_ID` | yes | Application ID |
| `GUILD_ID` | no | Register commands in one server only (instant, handy while developing) |
| `MODLOG_CHANNEL_ID` | no | Channel that receives moderation logs |
| `WELCOME_CHANNEL_ID` | no | Channel for join and leave messages |

5. Register the slash commands, then start the bot:

```
npm run deploy
npm start
```

Use `npm run dev` to restart automatically on file changes. Run `npm run deploy` again
whenever you add a command or change its options.

## Adding a command

```js
// src/commands/fun/coinflip.js
import { SlashCommandBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder().setName('coinflip').setDescription('Flip a coin'),
  cooldown: 5,
  async execute(interaction) {
    await interaction.reply(Math.random() < 0.5 ? 'Heads' : 'Tails');
  },
};
```

## Adding an event

```js
// src/events/messageReactionAdd.js
import { Events } from 'discord.js';

export default {
  name: Events.MessageReactionAdd,
  once: false,
  async execute(reaction, user, client) {
    // ...
  },
};
```

Add any intent the event needs in `src/index.js`.

## Docker

```
docker build -t discord-bot .
docker run --env-file .env discord-bot
```

## License

MIT
