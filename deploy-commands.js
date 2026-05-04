require('dotenv').config();
const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const commands = [
  new SlashCommandBuilder()
    .setName('setinfo')
    .setDescription('Zet info voor een user ID')
    .addStringOption(option =>
      option.setName('userid')
        .setDescription('User ID')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('info')
        .setDescription('Info')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('lookup')
    .setDescription('Bekijk user info')
    .addStringOption(option =>
      option.setName('userid')
        .setDescription('User ID')
        .setRequired(true)
    )
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  await rest.put(
    Routes.applicationGuildCommands(
      process.env.CLIENT_ID,
      process.env.GUILD_ID
    ),
    { body: commands }
  );

  console.log('✅ Commands geregistreerd!');
})();