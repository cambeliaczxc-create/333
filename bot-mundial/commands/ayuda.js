// commands/ayuda.js
// Comando !ayuda - Muestra todos los comandos disponibles

const logger = require('../utils/logger');

async function execute(message) {
  try {
    const prefix = process.env.COMMAND_PREFIX || '!';

    const response = 
      `🌍 **BOT MUNDIAL 2026 - COMANDOS**\n` +
      `${'─'.repeat(35)}\n\n` +
      `**📋 COMANDOS DISPONIBLES:**\n\n` +
      `\`${prefix}partidos\`\n` +
      `   → Partidos de hoy: en vivo, finalizados y próximos\n\n` +
      `\`${prefix}mundial\`\n` +
      `   → Próximos partidos y tabla de posiciones\n\n` +
      `\`${prefix}set-canal [#canal]\`\n` +
      `   → Configura el canal para notificaciones automáticas\n` +
      `   → Sin # usa el canal actual\n` +
      `   → Solo administradores\n\n` +
      `\`${prefix}ayuda\`\n` +
      `   → Muestra este mensaje\n\n` +
      `${'─'.repeat(35)}\n` +
      `**🔔 NOTIFICACIONES AUTOMÁTICAS:**\n` +
      `• ⚽ Inicio de cada partido\n` +
      `• ⚡ Goles en tiempo real\n` +
      `• ✅ Resultados finales\n\n` +
      `_Usá \`${prefix}set-canal\` para activar las notificaciones_`;

    await message.reply(response);
    logger.info(`Comando !ayuda ejecutado por ${message.author.tag}`);
  } catch (error) {
    logger.error('Error en comando !ayuda:', error.message);
  }
}

module.exports = { execute };
