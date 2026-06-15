// commands/partidos.js
// Comando !partidos - Muestra partidos en vivo y resultados del día

const footballAPI = require('../services/footballAPI');
const { formatTime, statusToText, isLive, isFinished } = require('../utils/helpers');
const logger = require('../utils/logger');

async function execute(message) {
  try {
    // Indicar que estamos buscando
    const loadingMsg = await message.reply('🔍 Buscando partidos del Mundial...');

    // Obtener partidos de hoy
    const fixtures = await footballAPI.getTodayMatches();

    if (!fixtures || fixtures.length === 0) {
      await loadingMsg.edit('📭 No hay partidos del Mundial programados para hoy.');
      return;
    }

    // Separar por estado
    const live = fixtures.filter(f => isLive(f.fixture.status.short));
    const finished = fixtures.filter(f => isFinished(f.fixture.status.short));
    const upcoming = fixtures.filter(f => !isLive(f.fixture.status.short) && !isFinished(f.fixture.status.short));

    let response = `🌍 **PARTIDOS DEL MUNDIAL - HOY**\n${'─'.repeat(35)}\n\n`;

    // EN VIVO
    if (live.length > 0) {
      response += `🔴 **EN VIVO:**\n`;
      for (const f of live) {
        const min = f.fixture.status.elapsed ? ` (min ${f.fixture.status.elapsed})` : '';
        response += `⚽ ${f.teams.home.name} **${f.goals.home ?? 0}-${f.goals.away ?? 0}** ${f.teams.away.name}${min}\n`;
      }
      response += '\n';
    }

    // FINALIZADOS
    if (finished.length > 0) {
      response += `✅ **FINALIZADOS:**\n`;
      for (const f of finished) {
        const status = f.fixture.status.short;
        const extra = status === 'AET' ? ' (P.Extra)' : status === 'PEN' ? ' (Penales)' : '';
        response += `${f.teams.home.name} **${f.goals.home ?? 0}-${f.goals.away ?? 0}** ${f.teams.away.name}${extra}\n`;
      }
      response += '\n';
    }

    // PRÓXIMOS DE HOY
    if (upcoming.length > 0) {
      response += `📅 **PRÓXIMOS HOY:**\n`;
      for (const f of upcoming) {
        const hora = formatTime(f.fixture.date);
        response += `${f.teams.home.name} vs ${f.teams.away.name} | ${hora} (ARG)\n`;
      }
    }

    if (live.length === 0 && finished.length === 0 && upcoming.length === 0) {
      response += 'No hay datos disponibles.';
    }

    response += `\n_Actualizado: ${new Date().toLocaleTimeString('es-AR', { timeZone: process.env.TIMEZONE || 'America/Argentina/Buenos_Aires' })}_`;

    await loadingMsg.edit(response);
    logger.info(`Comando !partidos ejecutado por ${message.author.tag}`);
  } catch (error) {
    logger.error('Error en comando !partidos:', error.message);
    await message.reply('❌ Error al obtener los partidos. Intentá de nuevo en un momento.');
  }
}

module.exports = { execute };
