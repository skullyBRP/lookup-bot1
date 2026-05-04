require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const db = require('./database');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once('ready', () => {
  console.log('Lookup Bot is online!');
});

// 🔐 ROLLEN
const setinfoRoleId = '1500901508760338622';
const lookupRoleId = '1500963469250400347';

// 📍 KANAAL LOCK
const allowedChannelId = '1500886539289362492';

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  // 🔒 alleen 1 kanaal
  if (interaction.channelId !== allowedChannelId) {
    return interaction.reply({
      content: '❌ Alleen in dit kanaal.',
      ephemeral: true
    });
  }

  // =========================
  // SETINFO
  // =========================
  if (interaction.commandName === 'setinfo') {

    if (!interaction.member.roles.cache.has(setinfoRoleId)) {
      return interaction.reply({
        content: '❌ Jij mag /setinfo niet gebruiken.',
        ephemeral: true
      });
    }

    const userId = interaction.options.getString('userid');
    const info = interaction.options.getString('info');

    db.run(
      `INSERT OR REPLACE INTO users (id, info) VALUES (?, ?)`,
      [userId, info],
      (err) => {
        if (err) {
          return interaction.reply({
            content: '❌ Opslaan mislukt.',
            ephemeral: true
          });
        }

        return interaction.reply({
          content: `✅ Info opgeslagen voor <@${userId}>`,
          ephemeral: true
        });
      }
    );
  }

  // =========================
  // LOOKUP
  // =========================
  if (interaction.commandName === 'lookup') {

    // 🔥 altijd echte member ophalen
    const member = await interaction.guild.members.fetch(interaction.user.id);

    if (!member.roles.cache.has(lookupRoleId)) {
      return interaction.reply({
        content: '❌ Jij mag /lookup niet gebruiken.',
        ephemeral: true
      });
    }

    const userId = interaction.options.getString('userid');

    const user = await client.users.fetch(userId).catch(() => null);

    db.get(
      `SELECT info FROM users WHERE id = ?`,
      [userId],
      async (err, row) => {

        if (err || !row || !user) {
          return interaction.reply({
            content: '❌ Geen data gevonden.',
            ephemeral: true
          });
        }

        const embed = {
          title: `${user.username}`,
          thumbnail: {
            url: user.displayAvatarURL({ dynamic: true })
          },
          fields: [
            {
              name: "Username",
              value: user.username,
              inline: true
            },
            {
              name: "Display Name",
              value: user.globalName || user.username,
              inline: true
            },
            {
              name: "Account gemaakt op",
              value: `<t:${Math.floor(user.createdTimestamp / 1000)}:F>`,
              inline: false
            },
            {
              name: "Info",
              value: row.info,
              inline: false
            }
          ],
          color: 0x00ffcc
        };

        await interaction.reply({
          embeds: [embed],
          ephemeral: true
        });

        // ⏱️ auto delete na 10 sec
        setTimeout(() => {
          interaction.deleteReply().catch(() => {});
        }, 10000);
      }
    );
  }
});

client.login(process.env.TOKEN);