// commands/mundial.js
// Comando !mundial - Info del mundial: próximos partidos y tabla de posiciones

const footballAPI = require('../services/footballAPI');
const { formatDateTime } = require('../utils/helpers');
const logger = require('../utils/logger');

async function execute(message) {
  try {
    const loadingMsg = await message.reply('🔍 Obteniendo información del Mundial...');

    // Obtener próximos partidos y tabla en paralelo
    const [upcoming, standingsData] = await Promise.all([
      footballAPI.getUpcomingMatches(3),
      footballAPI.getStandings(),
    ]);

    let response = `🌍 **MUNDIAL 2026 - INFORMACIÓN GENERAL**\n${'─'.repeat(38)}\n\n`;

    // PRÓXIMOS PARTIDOS
    if (upcoming && upcoming.length > 0) {
      response += `📅 **PRÓXIMOS PARTIDOS:**\n`;
      const next5 = upcoming.slice(0, 5);
      for (const f of next5) {
        const when = formatDateTime(f.fixture.date);
        const round = f.league.round ? ` | ${f.league.round}` : '';
        response += `${f.teams.home.name} vs ${f.teams.away.name}\n`;
        response += `   📆 ${when}${round}\n`;
      }
      if (upcoming.length > 5) {
        response += `   _...y ${upcoming.length - 5} partidos más_\n`;
      }
      response += '\n';
    } else {
      response += `📅 No hay próximos partidos programados en los próximos 3 días.\n\n`;
    }

    // TABLA DE POSICIONES
    if (standingsData && standingsData.length > 0) {
      response += `📊 **TABLA DE POSICIONES:**\n`;
      
      const leagueData = standingsData[0];
      const standings = leagueData?.league?.standings;
      
      if (standings && standings.length > 0) {
        // Los grupos pueden estar en standings[0] (liga normal) o en múltiples grupos
        const groups = Array.isArray(standings[0]) ? standings : [standings];
        
        for (const group of groups.slice(0, 4)) { // Máximo 4 grupos para no hacer el mensaje enorme
          if (group.length === 0) continue;
          
          const groupName = group[0]?.group || 'Grupo';
          response += `\n**${groupName}:**\n`;
          response += `Pos | Equipo           | PJ  | PTS\n`;
          response += `${'─'.repeat(35)}\n`;
          
          for (const team of group) {
            const pos = String(team.rank).padEnd(3);
            const name = (team.team.name || '').substring(0, 16).padEnd(16);
            const played = String(team.all.played || 0).padEnd(3);
            const pts = team.points || 0;
            response += `${pos} | ${name} | ${played} | ${pts}\n`;
          }
        }
        
        if (groups.length > 4) {
          response += `\n_Mostrando 4 de ${groups.length} grupos_\n`;
        }
      } else {
        response += `No hay tabla disponible aún.\n`;
      }
    } else {
      response += `📊 Tabla de posiciones no disponible.\n`;
    }

    response += `\n_Usa **!partidos** para ver resultados de hoy_`;

    await loadingMsg.edit(response);
    logger.info(`Comando !mundial ejecutado por ${message.author.tag}`);
  } catch (error) {
    logger.error('Error en comando !mundial:', error.message);
    await message.reply('❌ Error al obtener la información del Mundial. Intentá de nuevo.');
  }
}

module.exports = { execute };
