// services/footballAPI.js
// Servicio para consultar football-data.org (API gratuita)

const axios = require('axios');
const logger = require('../utils/logger');
const { sleep } = require('../utils/helpers');

const API_BASE = 'https://api.football-data.org/v4';
const MAX_RETRIES = 3;
const RETRY_DELAY = 5000;

// ID del Mundial 2026 en football-data.org
// WC = FIFA World Cup
const WORLD_CUP_CODE = 'WC';

/**
 * Headers base para todas las requests
 */
function getHeaders() {
  return {
    'X-Auth-Token': process.env.FOOTBALL_API_KEY,
  };
}

/**
 * Hace una llamada a la API con reintentos automáticos
 */
async function apiCall(endpoint, params = {}, retries = 0) {
  try {
    logger.debug(`API call: ${endpoint}`);

    const response = await axios.get(`${API_BASE}${endpoint}`, {
      headers: getHeaders(),
      params,
      timeout: 10000,
    });

    return response.data;
  } catch (error) {
    if (retries < MAX_RETRIES) {
      logger.warn(`Error en API (intento ${retries + 1}/${MAX_RETRIES}): ${error.message}`);
      await sleep(RETRY_DELAY * (retries + 1));
      return apiCall(endpoint, params, retries + 1);
    }

    logger.error(`Error definitivo en API después de ${MAX_RETRIES} intentos:`, error.message);
    throw error;
  }
}

/**
 * Convierte un partido de football-data.org a nuestro formato interno
 */
function parseMatch(match) {
  const statusMap = {
    'SCHEDULED': 'NS',
    'TIMED': 'NS',
    'IN_PLAY': '1H',
    'PAUSED': 'HT',
    'FINISHED': 'FT',
    'POSTPONED': 'PST',
    'SUSPENDED': 'SUSP',
    'CANCELLED': 'CANC',
  };

  return {
    fixture: {
      id: match.id,
      date: match.utcDate,
      status: {
        short: statusMap[match.status] || match.status,
        elapsed: match.minute || null,
      },
      venue: {
        name: match.venue || null,
        city: null,
      },
    },
    league: {
      round: match.stage || match.group || '',
    },
    teams: {
      home: {
        name: match.homeTeam?.name || 'Por confirmar',
        logo: match.homeTeam?.crest || null,
      },
      away: {
        name: match.awayTeam?.name || 'Por confirmar',
        logo: match.awayTeam?.crest || null,
      },
    },
    goals: {
      home: match.score?.fullTime?.home ?? match.score?.halfTime?.home ?? null,
      away: match.score?.fullTime?.away ?? match.score?.halfTime?.away ?? null,
    },
    _raw: match,
  };
}

/**
 * Obtiene todos los partidos del Mundial (hoy)
 */
async function getTodayMatches() {
  try {
    const today = new Date().toISOString().split('T')[0];
    const data = await apiCall(`/competitions/${WORLD_CUP_CODE}/matches`, {
      dateFrom: today,
      dateTo: today,
    });

    return (data.matches || []).map(parseMatch);
  } catch (error) {
    logger.error('Error obteniendo partidos de hoy:', error.message);
    return [];
  }
}

/**
 * Obtiene los partidos en vivo del Mundial
 */
async function getLiveMatches() {
  try {
    const data = await apiCall(`/competitions/${WORLD_CUP_CODE}/matches`, {
      status: 'IN_PLAY,PAUSED',
    });

    return (data.matches || []).map(parseMatch);
  } catch (error) {
    logger.error('Error obteniendo partidos en vivo:', error.message);
    return [];
  }
}

/**
 * Obtiene los próximos partidos del Mundial
 */
async function getUpcomingMatches(days = 3) {
  try {
    const today = new Date();
    const future = new Date();
    future.setDate(today.getDate() + days);

    const fromDate = today.toISOString().split('T')[0];
    const toDate = future.toISOString().split('T')[0];

    const data = await apiCall(`/competitions/${WORLD_CUP_CODE}/matches`, {
      status: 'SCHEDULED,TIMED',
      dateFrom: fromDate,
      dateTo: toDate,
    });

    return (data.matches || []).map(parseMatch);
  } catch (error) {
    logger.error('Error obteniendo próximos partidos:', error.message);
    return [];
  }
}

/**
 * Obtiene la tabla de posiciones del Mundial
 */
async function getStandings() {
  try {
    const data = await apiCall(`/competitions/${WORLD_CUP_CODE}/standings`);

    // Adaptar al formato que espera mundial.js
    if (!data.standings) return [];

    return [{
      league: {
        standings: data.standings.map(group =>
          (group.table || []).map(entry => ({
            rank: entry.position,
            group: group.stage === 'GROUP_STAGE' ? `Grupo ${entry.group || ''}` : group.stage,
            team: { name: entry.team?.name || '' },
            all: { played: entry.playedGames || 0 },
            points: entry.points || 0,
            goalDifference: entry.goalDifference || 0,
          }))
        ),
      },
    }];
  } catch (error) {
    logger.error('Error obteniendo tabla de posiciones:', error.message);
    return [];
  }
}

/**
 * Obtiene eventos (goles) de un partido específico
 * football-data.org incluye los goles dentro del partido
 */
async function getFixtureEvents(matchId) {
  try {
    const data = await apiCall(`/matches/${matchId}`);
    const goals = data.goals || [];

    return goals.map(g => ({
      type: 'Goal',
      detail: g.type === 'OWN_GOAL' ? 'Own Goal' : g.type === 'PENALTY' ? 'Penalty' : 'Normal Goal',
      time: { elapsed: g.minute || 0 },
      team: { name: g.team?.name || '' },
      player: { name: g.scorer?.name || 'Jugador desconocido' },
    }));
  } catch (error) {
    logger.error(`Error obteniendo eventos del partido ${matchId}:`, error.message);
    return [];
  }
}

/**
 * Verifica si la API key está configurada y funciona
 */
async function testConnection() {
  try {
    if (!process.env.FOOTBALL_API_KEY) {
      return { ok: false, error: 'FOOTBALL_API_KEY no configurada en .env' };
    }

    const data = await apiCall('/competitions/WC');
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

module.exports = {
  getLiveMatches,
  getTodayMatches,
  getUpcomingMatches,
  getStandings,
  getFixtureEvents,
  testConnection,
};
