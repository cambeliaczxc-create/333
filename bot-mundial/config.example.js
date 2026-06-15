// config.example.js
// Copia este archivo como config.js y completá los valores
// O mejor: usá el archivo .env (recomendado)

module.exports = {
  // Token del bot de Discord
  DISCORD_TOKEN: 'tu_token_aqui',

  // API Key de RapidAPI (API-Football)
  RAPIDAPI_KEY: 'tu_api_key_aqui',

  // ID de la liga del Mundial en API-Football
  // FIFA World Cup 2026: verificar el ID correcto en la API
  WORLD_CUP_LEAGUE_ID: 1,

  // Año de la temporada
  WORLD_CUP_SEASON: 2026,

  // Prefijo para los comandos
  COMMAND_PREFIX: '!',

  // Intervalo de polling en minutos
  MONITOR_INTERVAL: 5,

  // Timezone para horarios
  TIMEZONE: 'America/Argentina/Buenos_Aires',
};
