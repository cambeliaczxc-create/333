// utils/logger.js
// Sistema de logs con timestamps y niveles

const LOG_LEVELS = {
  INFO: '✅ INFO',
  WARN: '⚠️  WARN',
  ERROR: '❌ ERROR',
  DEBUG: '🔍 DEBUG',
  MATCH: '⚽ MATCH',
  NOTIF: '🔔 NOTIF',
};

/**
 * Formatea un timestamp legible
 */
function timestamp() {
  return new Date().toLocaleString('es-AR', {
    timeZone: process.env.TIMEZONE || 'America/Argentina/Buenos_Aires',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Loguea un mensaje con nivel y timestamp
 */
function log(level, message, data = null) {
  const prefix = LOG_LEVELS[level] || level;
  const ts = timestamp();
  const output = `[${ts}] ${prefix} | ${message}`;
  
  if (level === 'ERROR') {
    console.error(output);
    if (data) console.error(data);
  } else {
    console.log(output);
    if (data) console.log(data);
  }
}

module.exports = {
  info: (msg, data) => log('INFO', msg, data),
  warn: (msg, data) => log('WARN', msg, data),
  error: (msg, data) => log('ERROR', msg, data),
  debug: (msg, data) => log('DEBUG', msg, data),
  match: (msg, data) => log('MATCH', msg, data),
  notif: (msg, data) => log('NOTIF', msg, data),
};
