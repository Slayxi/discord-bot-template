import { SlashCommandBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder().setName('ping').setDescription('Show bot latency'),
  cooldown: 5,
  async execute(interaction, client) {
    const { resource } = await interaction.reply({ content: 'Pinging...', withResponse: true });
    const roundTrip = resource.message.createdTimestamp - interaction.createdTimestamp;
    await interaction.editReply(`Pong! Round trip ${roundTrip} ms, gateway ${client.ws.ping} ms.`);
  },
};
