// utils/helpers.js
// Funciones auxiliares para el bot

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/matches.json');

/**
 * Lee el archivo de estado de partidos
 */
function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    // Si no existe o está corrupto, devuelve estado vacío
    return { matches: [], notificationChannels: {}, lastUpdated: null };
  }
}

/**
 * Escribe el archivo de estado de partidos
 */
function writeData(data) {
  try {
    data.lastUpdated = new Date().toISOString();
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error escribiendo datos:', err);
    return false;
  }
}

/**
 * Guarda el canal de notificaciones para un servidor
 */
function setNotificationChannel(guildId, channelId) {
  const data = readData();
  data.notificationChannels[guildId] = channelId;
  writeData(data);
}

/**
 * Obtiene el canal de notificaciones de un servidor
 */
function getNotificationChannel(guildId) {
  const data = readData();
  return data.notificationChannels[guildId] || null;
}

/**
 * Formatea una fecha/hora en timezone local
 */
function formatDateTime(dateStr) {
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('es-AR', {
      timeZone: process.env.TIMEZONE || 'America/Argentina/Buenos_Aires',
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

/**
 * Formatea solo la hora en timezone local
 */
function formatTime(dateStr) {
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('es-AR', {
      timeZone: process.env.TIMEZONE || 'America/Argentina/Buenos_Aires',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

/**
 * Convierte el estado de la API a texto legible
 */
function statusToText(status) {
  const statuses = {
    'TBD': 'Por confirmar',
    'NS': 'No iniciado',
    '1H': 'Primera parte',
    'HT': 'Entretiempo',
    '2H': 'Segunda parte',
    'ET': 'Tiempo extra',
    'BT': 'Descanso tiempo extra',
    'P': 'Penales',
    'SUSP': 'Suspendido',
    'INT': 'Interrumpido',
    'FT': 'Finalizado',
    'AET': 'Finalizado (Tiempo extra)',
    'PEN': 'Finalizado (Penales)',
    'PST': 'Pospuesto',
    'CANC': 'Cancelado',
    'ABD': 'Abandonado',
    'AWD': 'Gana por defecto',
    'WO': 'Walkover',
    'LIVE': 'En vivo',
  };
  return statuses[status] || status;
}

/**
 * Determina si un partido está en vivo
 */
function isLive(status) {
  return ['1H', 'HT', '2H', 'ET', 'BT', 'P', 'LIVE'].includes(status);
}

/**
 * Determina si un partido terminó
 */
function isFinished(status) {
  return ['FT', 'AET', 'PEN', 'AWD', 'WO'].includes(status);
}

/**
 * Determina si un partido está programado (no iniciado)
 */
function isScheduled(status) {
  return ['NS', 'TBD'].includes(status);
}

/**
 * Espera X milisegundos (para reintentos)
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = {
  readData,
  writeData,
  setNotificationChannel,
  getNotificationChannel,
  formatDateTime,
  formatTime,
  statusToText,
  isLive,
  isFinished,
  isScheduled,
  sleep,
};
