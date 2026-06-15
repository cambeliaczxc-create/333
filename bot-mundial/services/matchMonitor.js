// services/matchMonitor.js
// Monitoreo de cambios en partidos: detecta inicios, goles y finales

const logger = require('../utils/logger');
const { readData, writeData, isLive, isFinished } = require('../utils/helpers');
const footballAPI = require('./footballAPI');
const notifier = require('./notifier');

let monitorInterval = null;

/**
 * Convierte un fixture de la API a nuestro formato interno
 */
function parseFixture(fixture) {
  return {
    id: fixture.fixture.id,
    home: fixture.teams.home.name,
    away: fixture.teams.away.name,
    home_logo: fixture.teams.home.logo,
    away_logo: fixture.teams.away.logo,
    status: fixture.fixture.status.short,
    elapsed: fixture.fixture.status.elapsed,
    score_home: fixture.goals.home ?? 0,
    score_away: fixture.goals.away ?? 0,
    datetime: fixture.fixture.date,
    venue: fixture.fixture.venue?.name,
    city: fixture.fixture.venue?.city,
    round: fixture.league.round,
    goals_notified: [],
    notified_start: false,
    notified_end: false,
  };
}

/**
 * Extrae los goles de los eventos de un fixture
 */
function extractGoals(events) {
  return events
    .filter(e => e.type === 'Goal' && e.detail !== 'Missed Penalty')
    .map(e => ({
      time: e.time.elapsed,
      player: e.player?.name || 'Jugador desconocido',
      team: e.team?.name || '',
      type: e.detail, // Normal Goal, Own Goal, Penalty
    }));
}

/**
 * Ejecuta un ciclo de monitoreo
 */
async function runMonitorCycle() {
  logger.debug('Iniciando ciclo de monitoreo...');

  try {
    // 1. Obtener partidos en vivo del Mundial
    const liveFixtures = await footballAPI.getLiveMatches();
    
    // 2. Obtener partidos de hoy (para detectar inicios inminentes)
    const todayFixtures = await footballAPI.getTodayMatches();
    
    // Combinar y deduplicar
    const allFixtureMap = new Map();
    for (const f of [...todayFixtures, ...liveFixtures]) {
      allFixtureMap.set(f.fixture.id, f);
    }
    const allFixtures = Array.from(allFixtureMap.values());

    if (allFixtures.length === 0) {
      logger.debug('No hay partidos del Mundial hoy');
      return;
    }

    logger.debug(`Procesando ${allFixtures.length} partidos...`);

    // 3. Leer estado guardado
    const data = readData();
    const savedMatchesMap = new Map(data.matches.map(m => [m.id, m]));
    const updatedMatches = [];

    // 4. Procesar cada partido
    for (const fixture of allFixtures) {
      const current = parseFixture(fixture);
      const saved = savedMatchesMap.get(current.id);

      // Si hay partido en vivo, obtener eventos detallados (goles)
      let goals = [];
      if (isLive(current.status)) {
        const events = await footballAPI.getFixtureEvents(current.id);
        goals = extractGoals(events);
      }

      if (!saved) {
        // Partido nuevo - inicializar estado
        current.goals_notified = [];
        current.notified_start = false;
        current.notified_end = false;

        // Si ya está en vivo cuando lo detectamos por primera vez
        if (isLive(current.status)) {
          await notifier.notifyMatchStart(current);
          current.notified_start = true;
          current.goals_notified = goals.map(g => `${g.team}-${g.time}-${g.player}`);
        }

        updatedMatches.push(current);
        continue;
      }

      // Partido ya conocido - detectar cambios
      current.goals_notified = saved.goals_notified || [];
      current.notified_start = saved.notified_start || false;
      current.notified_end = saved.notified_end || false;

      // Detectar INICIO de partido
      if (!saved.notified_start && isLive(current.status)) {
        await notifier.notifyMatchStart(current);
        current.notified_start = true;
      }

      // Detectar GOLES nuevos (comparar con los ya notificados)
      if (isLive(current.status) && goals.length > 0) {
        for (const goal of goals) {
          const goalKey = `${goal.team}-${goal.time}-${goal.player}`;
          
          if (!current.goals_notified.includes(goalKey)) {
            // Actualizar score antes de notificar
            await notifier.notifyGoal(current, goal);
            current.goals_notified.push(goalKey);
          }
        }
      }

      // Detectar FIN de partido
      if (!saved.notified_end && isFinished(current.status)) {
        // Solo notificar si ya habíamos notificado el inicio
        if (saved.notified_start || current.notified_start) {
          await notifier.notifyMatchEnd(current);
          current.notified_end = true;
        }
      }

      updatedMatches.push(current);
    }

    // 5. Guardar estado actualizado
    data.matches = updatedMatches;
    writeData(data);
    
    logger.debug(`Ciclo completado. ${updatedMatches.length} partidos guardados.`);
  } catch (error) {
    logger.error('Error en ciclo de monitoreo:', error.message);
  }
}

/**
 * Inicia el monitoreo periódico
 */
function startMonitoring(intervalMinutes = 5) {
  if (monitorInterval) {
    logger.warn('El monitor ya está corriendo');
    return;
  }

  const intervalMs = intervalMinutes * 60 * 1000;
  logger.info(`Iniciando monitoreo cada ${intervalMinutes} minutos`);

  // Ejecutar inmediatamente al iniciar
  runMonitorCycle();

  // Luego ejecutar periódicamente
  monitorInterval = setInterval(runMonitorCycle, intervalMs);
  logger.info('Monitor de partidos activo ✅');
}

/**
 * Detiene el monitoreo
 */
function stopMonitoring() {
  if (monitorInterval) {
    clearInterval(monitorInterval);
    monitorInterval = null;
    logger.info('Monitor de partidos detenido');
  }
}

module.exports = {
  startMonitoring,
  stopMonitoring,
  runMonitorCycle,
};
