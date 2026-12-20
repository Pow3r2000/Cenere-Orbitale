// Processo principale del client desktop di Cenere Orbitale.
const path = require("path");
const { app, BrowserWindow, Menu, ipcMain } = require("electron");
const { GAME_URL } = require("./config");
const { applySessionSecurity, hardenWebContents, isLocalPage } = require("./security");
const { runUpdateCheck } = require("./updater");

app.setAppUserModelId("app.base44.cenereorbitale");

// WebGL e accelerazione hardware: usa la GPU anche se il driver è in lista grigia.
app.commandLine.appendSwitch("ignore-gpu-blocklist");
app.commandLine.appendSwitch("enable-gpu-rasterization");
app.commandLine.appendSwitch("enable-zero-copy");
app.commandLine.appendSwitch("disable-renderer-backgrounding");

// Una sola copia del gioco alla volta.
if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let win = null;
const page = (name) => path.join(__dirname, "pages", name);
const showOffline = () => win && !win.isDestroyed() && win.loadFile(page("offline.html"));
const loadGame = () => win && !win.isDestroyed() && win.loadURL(GAME_URL);

function createWindow() {
  win = new BrowserWindow({
    width: 1600,
    height: 900,
    minWidth: 1024,
    minHeight: 600,
    title: "Cenere Orbitale",
    backgroundColor: "#0e0d0c",
    show: false,
    autoHideMenuBar: true,
    icon: path.join(__dirname, "..", "build", "icon.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      backgroundThrottling: false,
      spellcheck: false,
      devTools: !app.isPackaged,
    },
  });

  win.once("ready-to-show", () => win.show());
  win.on("page-title-updated", (event) => event.preventDefault());

  // F11 o Alt+Invio: schermo intero. Esc resta al gioco (pausa e rilascio del mouse).
  win.webContents.on("before-input-event", (event, input) => {
    if (input.type !== "keyDown") return;
    if (input.key === "F11" || (input.alt && input.key === "Enter")) {
      win.setFullScreen(!win.isFullScreen());
      event.preventDefault();
    }
    if (!app.isPackaged && input.key === "F12") win.webContents.toggleDevTools();
  });

  // Senza connessione: schermata con "Riprova" invece di una pagina vuota.
  win.webContents.on("did-fail-load", (_event, code, _desc, url, isMainFrame) => {
    if (!isMainFrame || code === -3 || isLocalPage(url)) return; // -3 = navigazione annullata
    showOffline();
  });
  win.webContents.on("render-process-gone", (_event, details) => {
    if (details.reason !== "clean-exit") showOffline();
  });

  win.webContents.once("did-finish-load", () => {
    runUpdateCheck(win).then(loadGame);
  });
  win.loadFile(page("splash.html"));
}

ipcMain.handle("app:version", () => app.getVersion());
ipcMain.on("app:retry", (event) => {
  if (isLocalPage(event.senderFrame && event.senderFrame.url)) loadGame();
});

app.on("second-instance", () => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
});

app.on("web-contents-created", (_event, wc) => hardenWebContents(wc));

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  applySessionSecurity();
  createWindow();
});

app.on("window-all-closed", () => app.quit());
