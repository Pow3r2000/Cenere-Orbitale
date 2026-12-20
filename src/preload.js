// Ponte minimo e sicuro tra le pagine e il client (isolato dal resto del sistema).
// window.cenereDesktop permette al gioco di riconoscere la versione desktop
// per i salvataggi online.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("cenereDesktop", {
  isDesktop: true,
  platform: process.platform,
  getVersion: () => ipcRenderer.invoke("app:version"),
  onUpdaterStatus: (callback) => {
    const handler = (_event, status) => callback(status);
    ipcRenderer.on("updater:status", handler);
    return () => ipcRenderer.removeListener("updater:status", handler);
  },
  retry: () => ipcRenderer.send("app:retry"),
  skipUpdate: () => ipcRenderer.send("app:skip-update"),
});
