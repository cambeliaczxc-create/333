# 🌍⚽ Bot de Discord - Notificaciones del Mundial 2026

Bot para recibir notificaciones automáticas de todos los partidos del Mundial en tu servidor de Discord.

## ✨ Características

- **Notificaciones automáticas** de inicio de partidos, goles y resultados finales
- **Comandos interactivos** para consultar partidos, tabla de posiciones y más
- **Monitoreo en tiempo real** con actualización cada 5 minutos
- **Soporte multi-servidor**: funciona en varios servidores a la vez
- **Reintentos automáticos** si la API falla temporalmente

---

## 📋 Requisitos Previos

- **Node.js** v16.9 o superior ([descargar](https://nodejs.org/))
- **Cuenta en Discord** con permisos para crear bots
- **Cuenta en RapidAPI** (gratis) para la API de fútbol

---

## 🚀 Instalación Paso a Paso

### Paso 1: Crear el Bot en Discord

1. Ir a [Discord Developer Portal](https://discord.com/developers/applications)
2. Click en **"New Application"** → Darle un nombre (ej: "Bot Mundial")
3. En el menú izquierdo, ir a **"Bot"**
4. Click en **"Add Bot"** → **"Yes, do it!"**
5. En la sección **"Privileged Gateway Intents"**, activar:
   - ✅ **Message Content Intent**
   - ✅ **Server Members Intent**
6. Click en **"Reset Token"** y copiar el token (¡no lo compartas!)

### Paso 2: Invitar el Bot a tu Servidor

1. En el Developer Portal, ir a **"OAuth2"** → **"URL Generator"**
2. En **Scopes** seleccionar: `bot`
3. En **Bot Permissions** seleccionar:
   - ✅ Send Messages
   - ✅ Read Messages / View Channels
   - ✅ Read Message History
   - ✅ Embed Links
4. Copiar la URL generada y abrirla en el navegador
5. Seleccionar tu servidor y autorizar

### Paso 3: Obtener la API Key de Fútbol

1. Ir a [RapidAPI - API Football](https://rapidapi.com/api-sports/api/api-football)
2. Click en **"Subscribe"** → Elegir el plan **Basic (gratis)**
3. Ir a tu Dashboard → **"My Apps"**
4. Copiar tu **API Key**

### Paso 4: Configurar el Proyecto

```bash
# Clonar/descargar el proyecto
cd bot-mundial

# Instalar dependencias
npm install

# Copiar el archivo de ejemplo
cp .env.example .env
```

Abrir el archivo `.env` y completar:

```env
DISCORD_TOKEN=tu_token_de_discord_aqui
RAPIDAPI_KEY=tu_api_key_de_rapidapi_aqui
WORLD_CUP_LEAGUE_ID=1
WORLD_CUP_SEASON=2026
TIMEZONE=America/Argentina/Buenos_Aires
```

> **Nota:** El `WORLD_CUP_LEAGUE_ID` puede variar. Verificá en la API cuál es el ID correcto para el Mundial 2026.

### Paso 5: Ejecutar el Bot

```bash
node index.js
```

Deberías ver algo así en la consola:

```
[15/06/2026, 10:00:00] ✅ INFO | Iniciando Bot Mundial 2026...
[15/06/2026, 10:00:02] ✅ INFO | Bot conectado como: Bot Mundial#1234
[15/06/2026, 10:00:02] ✅ INFO | Servidores activos: 1
[15/06/2026, 10:00:02] ✅ INFO | API de fútbol: Conexión exitosa ✅
[15/06/2026, 10:00:02] ✅ INFO | Iniciando monitoreo cada 5 minutos
[15/06/2026, 10:00:02] ✅ INFO | Bot del Mundial listo y funcionando! 🌍⚽
```

### Paso 6: Configurar el Canal de Notificaciones

En tu servidor de Discord (como administrador):

```
!set-canal #mundial
```

¡Listo! El bot comenzará a enviar notificaciones automáticas en ese canal.

---

## 💬 Comandos Disponibles

| Comando | Descripción |
|---------|-------------|
| `!partidos` | Partidos de hoy: en vivo, finalizados y próximos |
| `!mundial` | Próximos partidos y tabla de posiciones |
| `!set-canal [#canal]` | Configurar canal de notificaciones (solo admins) |
| `!ayuda` | Lista de todos los comandos |

---

## 🔔 Formato de Notificaciones

```
⚽ AHORA EN VIVO: Argentina vs Francia | Minuto 0

⚡ GOOOOOL! Argentina | Argentina 1-0 Francia | Messi (min 23)

✅ FINAL: Argentina 2-1 Francia | Estadio Lusail, Lusail
```

---

## 🔧 Estructura del Proyecto

```
bot-mundial/
├── index.js                    # Archivo principal
├── config.example.js           # Ejemplo de configuración
├── .env.example                # Variables de entorno de ejemplo
├── package.json                # Dependencias NPM
├── commands/
│   ├── partidos.js             # !partidos
│   ├── mundial.js              # !mundial
│   ├── setCanal.js             # !set-canal
│   └── ayuda.js                # !ayuda
├── services/
│   ├── footballAPI.js          # Llamadas a la API de fútbol
│   ├── matchMonitor.js         # Monitoreo de cambios
│   └── notifier.js             # Sistema de notificaciones
├── utils/
│   ├── logger.js               # Logs con timestamps
│   └── helpers.js              # Funciones auxiliares
└── data/
    └── matches.json            # Estado actual de partidos
```

---

## ☁️ Deployment 24/7

### Opción 1: Railway (Recomendado - Gratis)

1. Crear cuenta en [railway.app](https://railway.app)
2. New Project → Deploy from GitHub repo
3. Agregar variables de entorno en Settings → Variables
4. El bot se mantiene vivo automáticamente

### Opción 2: Render (Gratis)

1. Crear cuenta en [render.com](https://render.com)
2. New → Web Service → conectar tu repositorio
3. Build Command: `npm install`
4. Start Command: `node index.js`
5. Agregar variables de entorno en Environment

### Opción 3: Tu PC (con PM2)

```bash
# Instalar PM2 globalmente
npm install -g pm2

# Iniciar el bot con PM2
pm2 start index.js --name "bot-mundial"

# Ver logs
pm2 logs bot-mundial

# Iniciar automáticamente al reiniciar la PC
pm2 startup
pm2 save
```

### Opción 4: Replit

1. Crear cuenta en [replit.com](https://replit.com)
2. New Repl → Import from GitHub
3. En Secrets (🔒), agregar DISCORD_TOKEN y RAPIDAPI_KEY
4. Usar UptimeRobot para mantenerlo vivo (pinguear cada 5 min)

---

## 🐛 Troubleshooting

### El bot no se conecta
- Verificar que el `DISCORD_TOKEN` sea correcto en `.env`
- Asegurarse de que el bot esté invitado al servidor
- Verificar que **Message Content Intent** esté activado en el Developer Portal

### No llegan notificaciones
- Ejecutar `!set-canal` para configurar el canal
- Verificar que el bot tenga permisos de escritura en ese canal
- Comprobar que `RAPIDAPI_KEY` sea válida

### Error "Missing Access" o "Missing Permissions"
- El bot necesita permisos: Send Messages, Read Messages, View Channels
- Verificar los permisos del bot en el servidor (rol del bot)

### La API devuelve 0 partidos
- El `WORLD_CUP_LEAGUE_ID` puede ser incorrecto
- Consultar en `https://api-football-v1.p.rapidapi.com/v3/leagues?name=World%20Cup` para obtener el ID correcto
- La API gratuita tiene límite de 100 requests/día

### El bot dice "Token inválido"
- Regenerar el token en Discord Developer Portal
- Actualizar el `.env` con el nuevo token

---

## 📊 Límites de la API Gratuita

| Plan | Requests/día | Requests/minuto |
|------|-------------|-----------------|
| Basic (Gratis) | 100 | 10 |
| Pro | Ilimitado | 30 |

Con el plan gratuito y polling cada 5 minutos, el bot consume aproximadamente:
- 288 requests/día en días normales
- Puede exceder el límite en días de mucho partido

**Recomendación:** Aumentar el intervalo a 10 minutos en `.env`: `MONITOR_INTERVAL=10`

---

## 📝 Licencia

MIT - Usalo, modificalo y compartilo libremente.

---

*Creado para el Mundial 2026 🌍⚽*
