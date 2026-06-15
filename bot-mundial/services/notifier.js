// services/notifier.js
// Sistema de notificaciones: envía mensajes a los canales de Discord configurados

const logger = require('../utils/logger');
const { getNotificationChannel } = require('../utils/helpers');

let discordClient = null;

/**
 * Inicializa el notifier con el cliente de Discord
 */
function init(client) {
  discordClient = client;
  logger.info('Notifier inicializado');
}

/**
 * Envía una notificación a todos los servidores que tengan canal configurado
 */
async function sendNotification(message) {
  if (!discordClient) {
    logger.error('Notifier no inicializado - falta el cliente Discord');
    return;
  }

  const guilds = discordClient.guilds.cache;
  let sent = 0;
  let failed = 0;

  for (const [guildId, guild] of guilds) {
    try {
      const channelId = getNotificationChannel(guildId);
      
      if (!channelId) {
        // Este servidor no tiene canal configurado, skip silencioso
        continue;
      }

      const channel = await guild.channels.fetch(channelId).catch(() => null);
      
      if (!channel) {
        logger.warn(`Canal ${channelId} no encontrado en servidor ${guild.name}`);
        continue;
      }

      if (!channel.isTextBased()) {
        logger.warn(`Canal ${channelId} no es de texto en servidor ${guild.name}`);
        continue;
      }

      await channel.send(message);
      sent++;
      logger.notif(`Notificación enviada a #${channel.name} en ${guild.name}`);
    } catch (error) {
      failed++;
      logger.error(`Error enviando notificación al servidor ${guildId}:`, error.message);
    }
  }

  if (sent > 0) {
    logger.notif(`Notificación enviada a ${sent} servidor(es)${failed > 0 ? `, falló en ${failed}` : ''}`);
  }
}

/**
 * Notificación de partido iniciado
 */
async function notifyMatchStart(match) {
  const { home, away, elapsed } = match;
  const msg = `⚽ **AHORA EN VIVO:** ${home} vs ${away} | Minuto ${elapsed || 0}`;
  logger.match(`INICIO: ${home} vs ${away}`);
  await sendNotification(msg);
}

/**
 * Notificación de gol
 */
async function notifyGoal(match, goalEvent) {
  const { home, away, score_home, score_away } = match;
  const { player, team, time } = goalEvent;
  
  const msg = `⚡ **GOOOOOL!** ${team} | ${home} ${score_home}-${score_away} ${away} | ${player} (min ${time})`;
  logger.match(`GOL: ${player} (${team}) min ${time} | ${home} ${score_home}-${score_away} ${away}`);
  await sendNotification(msg);
}

/**
 * Notificación de fin de partido
 */
async function notifyMatchEnd(match) {
  const { home, away, score_home, score_away, venue, city } = match;
  const location = venue ? `${venue}${city ? ', ' + city : ''}` : '';
  
  let msg = `✅ **FINAL:** ${home} ${score_home}-${score_away} ${away}`;
  if (location) msg += ` | ${location}`;
  
  logger.match(`FINAL: ${home} ${score_home}-${score_away} ${away}`);
  await sendNotification(msg);
}

/**
 * Notificación de próximo partido (informativa)
 */
async function notifyUpcoming(match) {
  const { home, away, datetime } = match;
  
  let timeStr = 'Próximamente';
  if (datetime) {
    timeStr = new Date(datetime).toLocaleString('es-AR', {
      timeZone: process.env.TIMEZONE || 'America/Argentina/Buenos_Aires',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  
  const msg = `📅 **PRÓXIMO:** ${home} vs ${away} | Hoy a las ${timeStr} (ARG)`;
  await sendNotification(msg);
}

module.exports = {
  init,
  sendNotification,
  notifyMatchStart,
  notifyGoal,
  notifyMatchEnd,
  notifyUpcoming,
};
