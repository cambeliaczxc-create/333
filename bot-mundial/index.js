// index.js
// Archivo principal del Bot de Discord para notificaciones del Mundial

require('dotenv').config();

const { Client, GatewayIntentBits } = require('discord.js');
const logger = require('./utils/logger');
const notifier = require('./services/notifier');
const matchMonitor = require('./services/matchMonitor');
const footballAPI = require('./services/footballAPI');

// Comandos disponibles
const commands = {
  'partidos': require('./commands/partidos'),
  'mundial':  require('./commands/mundial'),
  'set-canal': require('./commands/setCanal'),
  'ayuda':    require('./commands/ayuda'),
};

// ─── Validación de configuración ────────────────────────────────────────────

function validateConfig() {
  const required = ['DISCORD_TOKEN', 'FOOTBALL_API_KEY'];
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    logger.error(`Faltan variables de entorno: ${missing.join(', ')}`);
    logger.error('Copiá .env.example a .env y completá los valores');
    process.exit(1);
  }
}

// ─── Inicialización del cliente Discord ─────────────────────────────────────

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

// ─── Eventos del cliente ─────────────────────────────────────────────────────

client.once('ready', async () => {
  logger.info(`Bot conectado como: ${client.user.tag}`);
  logger.info(`Servidores activos: ${client.guilds.cache.size}`);
  
  // Establecer estado del bot
  client.user.setActivity('Mundial 2026 ⚽', { type: 3 }); // Type 3 = Watching

  // Inicializar notifier con el cliente
  notifier.init(client);

  // Verificar conexión con la API
  logger.info('Verificando conexión con API de fútbol...');
  const apiTest = await footballAPI.testConnection();
  if (apiTest.ok) {
    logger.info('API de fútbol: Conexión exitosa ✅');
  } else {
    logger.warn(`API de fútbol: ${apiTest.error}`);
    logger.warn('Las notificaciones automáticas no funcionarán sin API key válida');
  }

  // Iniciar monitoreo de partidos
  const intervalMinutes = parseInt(process.env.MONITOR_INTERVAL) || 5;
  matchMonitor.startMonitoring(intervalMinutes);
  
  logger.info('─'.repeat(40));
  logger.info('Bot del Mundial listo y funcionando! 🌍⚽');
  logger.info('─'.repeat(40));
});

client.on('messageCreate', async (message) => {
  // Ignorar mensajes de bots
  if (message.author.bot) return;
  
  // Ignorar mensajes sin prefijo
  const prefix = process.env.COMMAND_PREFIX || '!';
  if (!message.content.startsWith(prefix)) return;

  // Parsear el comando
  const args = message.content.slice(prefix.length).trim().split(/\s+/);
  const commandName = args.shift().toLowerCase();

  // Buscar el handler del comando
  const command = commands[commandName];
  if (!command) return; // Comando no reconocido, ignorar silenciosamente

  // Ejecutar el comando
  logger.info(`Comando: ${prefix}${commandName} | Usuario: ${message.author.tag} | Servidor: ${message.guild?.name}`);
  
  try {
    await command.execute(message, args);
  } catch (error) {
    logger.error(`Error ejecutando !${commandName}:`, error);
    try {
      await message.reply('❌ Ocurrió un error inesperado. Intentá de nuevo.');
    } catch {
      // Si no podemos responder, solo logueamos
    }
  }
});

// ─── Manejo de errores globales ──────────────────────────────────────────────

client.on('error', (error) => {
  logger.error('Error del cliente Discord:', error.message);
});

client.on('warn', (warning) => {
  logger.warn('Advertencia Discord:', warning);
});

// Capturar errores no manejados para evitar que el bot se caiga
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Promise rechazada no manejada:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Excepción no capturada:', error.message);
  // En producción podrías querer reiniciar el proceso acá
});

// Limpieza al cerrar
process.on('SIGINT', () => {
  logger.info('Cerrando bot...');
  matchMonitor.stopMonitoring();
  client.destroy();
  process.exit(0);
});

// ─── Conectar al bot ──────────────────────────────────────────────────────────

logger.info('Iniciando Bot Mundial 2026...');
validateConfig();

client.login(process.env.DISCORD_TOKEN).catch((error) => {
  logger.error('Error al conectar con Discord:', error.message);
  logger.error('Verificá que el DISCORD_TOKEN sea válido en tu archivo .env');
  process.exit(1);
});
