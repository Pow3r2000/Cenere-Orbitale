// Configurazione di sicurezza: navigazione limitata al gioco,
// permessi minimi (solo blocco del puntatore e schermo intero), niente download.
const path = require("path");
const { pathToFileURL } = require("url");
const { session, shell } = require("electron");
const { GAME_ORIGIN, AUTH_HOSTS } = require("./config");

const PAGES_URL = pathToFileURL(path.join(__dirname, "pages")).href + "/";
const ALLOWED_PERMISSIONS = new Set(["pointerLock", "fullscreen", "clipboard-sanitized-write"]);

function isGame(url) {
  try {
    return new URL(url).origin === GAME_ORIGIN;
  } catch {
    return false;
  }
}

function isLocalPage(url) {
  return typeof url === "string" && url.startsWith(PAGES_URL);
}

function isAuthHost(url) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && AUTH_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith("." + h));
  } catch {
    return false;
  }
}

function isAllowedNavigation(url) {
  return isGame(url) || isLocalPage(url) || isAuthHost(url);
}

// I link esterni (es. Discord, documentazione) si aprono nel browser di sistema.
function openExternal(url) {
  try {
    const u = new URL(url);
    if (u.protocol === "https:" || u.protocol === "mailto:") shell.openExternal(url);
  } catch {
    /* indirizzo non valido */
  }
}

function applySessionSecurity() {
  const ses = session.defaultSession;
  ses.setPermissionRequestHandler((wc, permission, callback, details) => {
    const url = (details && details.requestingUrl) || wc.getURL();
    callback(ALLOWED_PERMISSIONS.has(permission) && isGame(url));
  });
  ses.setPermissionCheckHandler((_wc, permission, origin) => ALLOWED_PERMISSIONS.has(permission) && origin === GAME_ORIGIN);
  ses.on("will-download", (event) => event.preventDefault());
}

function hardenWebContents(wc) {
  wc.on("will-navigate", (event, url) => {
    if (isAllowedNavigation(url)) return;
    event.preventDefault();
    openExternal(url);
  });
  wc.on("will-redirect", (event, url) => {
    if (!isAllowedNavigation(url)) event.preventDefault();
  });
  wc.setWindowOpenHandler(({ url }) => {
    if (isGame(url) || isAuthHost(url)) wc.loadURL(url);
    else openExternal(url);
    return { action: "deny" };
  });
  wc.on("will-attach-webview", (event) => event.preventDefault());
}

module.exports = { applySessionSecurity, hardenWebContents, isGame, isLocalPage };
