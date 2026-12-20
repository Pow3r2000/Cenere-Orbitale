// Aggiornamento automatico del client tramite le release di GitHub.
// Si risolve quando il gioco può partire: client già aggiornato, errore,
// tempo scaduto oppure "Gioca ora". Se l'aggiornamento è pronto, lo installa e riavvia.
const { app, ipcMain } = require("electron");
const log = require("electron-log/main");
const { autoUpdater } = require("electron-updater");
const { UPDATE_TIMEOUT_MS } = require("./config");

function runUpdateCheck(win) {
  return new Promise((resolve) => {
    const send = (status) => {
      if (!win.isDestroyed()) win.webContents.send("updater:status", status);
    };

    if (!app.isPackaged) {
      send({ state: "dev" });
      setTimeout(resolve, 600);
      return;
    }

    log.transports.file.level = "info";
    autoUpdater.logger = log;
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = true;

    let done = false;
    const proceed = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(proceed, UPDATE_TIMEOUT_MS);
    // "Gioca ora": il download continua e l'aggiornamento si installa alla chiusura.
    ipcMain.once("app:skip-update", proceed);

    autoUpdater.on("checking-for-update", () => send({ state: "checking" }));
    autoUpdater.on("update-available", (info) => {
      clearTimeout(timer);
      send({ state: "available", version: info.version });
    });
    autoUpdater.on("update-not-available", () => {
      send({ state: "latest" });
      setTimeout(proceed, 400);
    });
    autoUpdater.on("download-progress", (p) => send({ state: "downloading", percent: Math.round(p.percent) }));
    autoUpdater.on("update-downloaded", (info) => {
      if (done) return; // già in gioco: si installa alla chiusura
      send({ state: "installing", version: info.version });
      setTimeout(() => autoUpdater.quitAndInstall(true, true), 1200);
    });
    autoUpdater.on("error", (err) => {
      log.warn("Aggiornamento non riuscito", err);
      send({ state: "error" });
      setTimeout(proceed, 800);
    });

    autoUpdater.checkForUpdates().catch(() => proceed());
  });
}

module.exports = { runUpdateCheck };
