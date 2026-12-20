// Impostazioni del client desktop.
// Il client carica sempre l'ultima versione pubblicata del gioco su Base44:
// ogni nuova pubblicazione arriva ai giocatori senza reinstallare nulla.
const GAME_URL = "https://orbit-ash-quest.base44.app/";
const GAME_ORIGIN = new URL(GAME_URL).origin;

// Domini ammessi oltre al gioco: solo quelli usati per l'accesso all'account.
const AUTH_HOSTS = ["base44.com", "accounts.google.com"];

// Tempo massimo di attesa del controllo aggiornamenti prima di avviare il gioco.
const UPDATE_TIMEOUT_MS = 12000;

module.exports = { GAME_URL, GAME_ORIGIN, AUTH_HOSTS, UPDATE_TIMEOUT_MS };
