# Cenere Orbitale · Client desktop

Client Windows di **Cenere Orbitale**. Apre l'ultima versione pubblicata del gioco
(https://orbit-ash-quest.base44.app) in una finestra dedicata: ogni modifica pubblicata su Base44
arriva subito ai giocatori, senza reinstallare. Il client si aggiorna da solo solo quando
pubblichi una nuova versione del client stesso su GitHub.

## Contenuto

| Percorso | A cosa serve |
| --- | --- |
| package.json | Nome, versione e dipendenze del client |
| electron-builder.yml | Configurazione dell'installer Windows e degli aggiornamenti |
| src/main.js | Finestra del gioco, schermo intero, accelerazione hardware |
| src/security.js | Navigazione limitata al gioco, permessi minimi |
| src/updater.js | Aggiornamento automatico tramite le release di GitHub |
| src/preload.js | Ponte sicuro tra gioco e client |
| src/pages/ | Schermata di avvio e schermata "Riprova" |
| build/icon.png | Icona ufficiale |
| .github/workflows/build-windows.yml | Compilazione automatica su GitHub |
| CHANGELOG.md | Novità di ogni versione del client |

## 1. Copia i file nel repository con GitHub Desktop

1. Estrai lo ZIP (tasto destro → **Estrai tutto**).
2. In GitHub Desktop seleziona il repository **Cenere-Orbitale**, poi **Repository → Show in Explorer**.
3. In Esplora file attiva **Visualizza → Mostra → Elementi nascosti**, così vedi la cartella **.github**.
4. Apri la cartella estratta **Cenere-Orbitale-desktop** e copia **tutto il suo contenuto**
   (non la cartella stessa) nella cartella del repository. Alla fine nella cartella principale
   del repository devono esserci direttamente package.json, electron-builder.yml, src, build e .github.
5. Torna in GitHub Desktop: a sinistra compaiono i file nuovi.
6. In basso a sinistra scrivi come riepilogo **Client desktop 1.0.0** e premi **Commit to main**.
7. Premi **Push origin** in alto.

> Il repository deve essere **pubblico**: il client scarica gli aggiornamenti dalle release pubbliche.
> Non usare questo repository per la sincronizzazione GitHub di Base44: tieni il client separato.

## 2. Permessi di GitHub Actions (una volta sola)

Sul sito di GitHub, nel repository: **Settings → Actions → General → Workflow permissions →
Read and write permissions → Save**.

## 3. Installer di prova (consigliato prima della prima release)

1. Sul sito: scheda **Actions** → **Build Windows** → **Run workflow** → **Run workflow**.
2. Attendi il segno verde (circa 5–10 minuti).
3. Apri l'esecuzione e scarica **Cenere-Orbitale-Windows** in fondo alla pagina (sezione Artifacts).
4. Estrai e avvia **Cenere-Orbitale-Setup-1.0.0.exe**.
   Senza firma Windows mostra "PC protetto": **Ulteriori informazioni → Esegui comunque**.
5. Controlla: avvio, F11, mira con il mouse, accesso all'account, salvataggio.

L'installer di prova non viene pubblicato e non aggiorna nessuno.

## 4. Pubblicare una versione

1. In GitHub Desktop apri la scheda **History**, tasto destro sull'ultimo commit → **Create Tag…**.
2. Scrivi **v1.0.0** (deve coincidere con "version" di package.json, con la v davanti) → **Create Tag**.
3. Premi **Push origin**: il tag viene inviato e GitHub inizia la compilazione.
4. Quando l'esecuzione in **Actions** è verde, apri **Releases**: trovi la bozza **v1.0.0**
   con l'installer, il file .blockmap e **latest.yml** (serve agli aggiornamenti, non cancellarlo).
5. Premi **Edit**, incolla le novità dal CHANGELOG e premi **Publish release**.
   Questa è la tua approvazione: prima di questo passaggio nessun giocatore riceve la versione.

## 5. Versioni successive del client

1. Modifica "version" in package.json (es. 1.0.1) e aggiungi le novità in CHANGELOG.md.
2. Commit e Push origin da GitHub Desktop.
3. Crea il tag **v1.0.1**, Push origin, e pubblica la bozza come al punto 4.
4. Al successivo avvio i client installati scaricano e installano la nuova versione da soli.

Le modifiche al gioco (grafica, missioni, armi…) **non** richiedono una nuova versione del client:
basta pubblicarle su Base44.

## Firma del codice (facoltativa ma consigliata)

Con un certificato di firma del codice in formato .pfx, sul sito: **Settings → Secrets and
variables → Actions → New repository secret**:

- **CSC_LINK**: il contenuto del file .pfx codificato in base64
- **CSC_KEY_PASSWORD**: la password del certificato

La compilazione li usa automaticamente. Non inserirli mai nei file del repository.

## Note

- **Salvataggi**: il client desktop ha un salvataggio locale separato da quello del browser.
  Accedi con lo stesso account per avere gli stessi progressi su web e desktop.
- **Accesso con Google**: Google può rifiutare l'accesso dalle app desktop. In quel caso accedi con email e password.
- **Controlli**: clic sulla finestra per mirare, Esc per la pausa e liberare il mouse, F11 o Alt+Invio per lo schermo intero.
- **Portatili con due schede video**: se il gioco va lento, in Windows apri Impostazioni → Schermo →
  Grafica, aggiungi Cenere Orbitale e scegli "Prestazioni elevate".
- **Prova sul tuo PC (facoltativa)**: installa Node.js 20, poi nella cartella del repository esegui
  "npm install" e "npm start".
