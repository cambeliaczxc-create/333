// commands/setCanal.js
// Comando !set-canal - Designar canal para recibir notificaciones automáticas

const { setNotificationChannel } = require('../utils/helpers');
const logger = require('../utils/logger');

async function execute(message) {
  try {
    // Verificar permisos: solo admins pueden configurar el canal
    if (!message.member.permissions.has('ManageChannels')) {
      await message.reply('❌ Solo los administradores pueden configurar el canal de notificaciones.');
      return;
    }

    // Verificar si se mencionó un canal
    const mentionedChannel = message.mentions.channels.first();
    
    let targetChannel;
    
    if (mentionedChannel) {
      // Usar el canal mencionado: !set-canal #mundial
      targetChannel = mentionedChannel;
    } else {
      // Usar el canal actual si no se mencionó ninguno
      targetChannel = message.channel;
    }

    // Verificar que el canal sea de texto
    if (!targetChannel.isTextBased()) {
      await message.reply('❌ El canal debe ser un canal de texto.');
      return;
    }

    // Verificar que el bot tenga permisos para escribir en ese canal
    const botMember = message.guild.members.me;
    const perms = targetChannel.permissionsFor(botMember);
    
    if (!perms.has('SendMessages')) {
      await message.reply(`❌ No tengo permisos para enviar mensajes en ${targetChannel}.`);
      return;
    }

    // Guardar la configuración
    setNotificationChannel(message.guild.id, targetChannel.id);

    // Confirmar al usuario
    await message.reply(`✅ ¡Listo! Las notificaciones del Mundial se enviarán a ${targetChannel}.`);

    // Enviar mensaje de prueba al canal configurado
    if (targetChannel.id !== message.channel.id) {
      await targetChannel.send(
        `🌍 **Bot Mundial configurado** ✅\n` +
        `Este canal recibirá notificaciones automáticas de:\n` +
        `• ⚽ Inicio de partidos\n` +
        `• ⚡ Goles en tiempo real\n` +
        `• ✅ Resultados finales`
      );
    }

    logger.info(`Canal de notificaciones configurado: #${targetChannel.name} en ${message.guild.name} por ${message.author.tag}`);
  } catch (error) {
    logger.error('Error en comando !set-canal:', error.message);
    await message.reply('❌ Error al configurar el canal. Verificá los permisos del bot.');
  }
}

module.exports = { execute };
