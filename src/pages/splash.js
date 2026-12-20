const api = window.cenereDesktop;
const statusEl = document.getElementById("status");
const fill = document.getElementById("fill");
const skip = document.getElementById("skip");
const versionEl = document.getElementById("version");

const TEXT = {
  checking: "Controllo aggiornamenti…",
  latest: "Client aggiornato. Discesa su Vespera…",
  error: "Aggiornamenti non raggiungibili. Avvio del gioco…",
  dev: "Modalità sviluppo. Avvio del gioco…",
};

api.getVersion().then((v) => {
  versionEl.textContent = "Versione " + v;
});

api.onUpdaterStatus((s) => {
  if (s.state === "available") {
    statusEl.textContent = "Nuova versione " + s.version + " trovata…";
    skip.hidden = false;
  } else if (s.state === "downloading") {
    statusEl.textContent = "Scaricamento aggiornamento · " + s.percent + "%";
    fill.style.width = s.percent + "%";
    skip.hidden = false;
  } else if (s.state === "installing") {
    statusEl.textContent = "Installazione della versione " + s.version + "…";
    fill.style.width = "100%";
    skip.hidden = true;
  } else {
    statusEl.textContent = TEXT[s.state] || statusEl.textContent;
    if (s.state !== "checking") fill.style.width = "100%";
  }
});

skip.addEventListener("click", () => {
  skip.disabled = true;
  statusEl.textContent = "L'aggiornamento verrà installato alla chiusura del gioco.";
  api.skipUpdate();
});
