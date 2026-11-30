<h1 align="center">Monster Arena</h1>

<p align="center" style="font-family: monospace">Made by <a href="https://github.com/matbagnoletti">@matbagnoletti</a></p>
<p align="center" style="font-family: monospace">Esercitazione di Programmazione Web e Mobile con Laboratorio · UniPG</p>
<p align="center" style="font-family: monospace">Docente: prof. <a href="https://www.carlotaticchi.it/courses/programmazione_web_e_mobile_con_laboratorio/">Carlo Taticchi</a></p>
<p align="center">
    <img src="https://img.shields.io/badge/Version-1.0.0-green?style=for-the-badge" alt="Versione 1.0.0">
    <img src="https://img.shields.io/badge/Language-JavaScript-orange?style=for-the-badge" alt="JavaScript">
    <img src="https://img.shields.io/badge/Server-Express-444444?style=for-the-badge" alt="Express">
</p>

## Sommario

- [Descrizione](#descrizione)
- [Requisiti](#requisiti)
- [Richiesta dell'esercizio](#richiesta-dellesercizio)
- [Installazione e utilizzo](#installazione-e-utilizzo)
- [Struttura del progetto](#struttura-del-progetto)
  - [Funzioni e gestori](#funzioni-e-gestori)
- [Comunicazione client-server e middleware](#comunicazione-client-server-e-middleware)
- [Endpoint HTTP](#endpoint-http)
- [Regole del gioco](#regole-del-gioco)
- [Risorse](#risorse)

## Descrizione

**Monster Arena** è un gioco a turni in cui il giocatore affronta una sequenza di mostri casuali. Il punteggio è il numero di mostri sconfitti prima di esaurire i punti vita. Visitando di nuovo il sito dallo stesso browser si può riprendere una partita attiva, salvo che il Server non sia stato disconnesso o riavviato.

## Requisiti

- **Node.js** per eseguire JavaScript sul server. Il progetto è stato verificato con Node.js 24.
- **pnpm 11.24.0**, la versione indicata in [package.json](package.json).
- Un browser per usare l'interfaccia. Il terminale è sufficiente per avviare il server.

## Richiesta dell'esercizio

Realizzare un gioco a turni con un client in HTML, CSS e JavaScript e un server Node.js con Express. Il browser deve comunicare con il server tramite richieste HTTP con [`fetch()`](client/js/index.js#L16) e aggiornare la schermata dopo ogni turno. Il server deve poter gestire più partite indipendenti e mantenere un record comune. La consegna è riportata in [SPECIFICHE.md](SPECIFICHE.md). [Traccia ufficiale](https://www.carlotaticchi.it/courses/programmazione_web_e_mobile_con_laboratorio/exercises/ESERCIZIO%20MA.md).

## Installazione e utilizzo

Aprire un terminale nella cartella del progetto ed eseguire i comandi seguenti.

```powershell
pnpm install
pnpm start
```

Aprire con un browser il link localhost mostrato da terminale ([http://localhost:3000](http://localhost:3000)), e dopo aver compilato lo username di gioco, selezionare **Inizia partita**. Per poter eseguire il gioco da un altro computer della stessa rete locale digitare `http://IP_DEL_SERVER:3000`. Per arrestare il server premere `Ctrl+C` nel terminale.

## Struttura del progetto

| File o cartella | Responsabilità |
| --- | --- |
| [client/index.html](client/index.html) e [index.js](client/js/index.js) | Home, form di avvio e ripresa automatica di una partita attiva. |
| [client/game.html](client/game.html) e [game.js](client/js/game.js) | Schermata di gioco, pulsanti, barre `<progress>` di HP e MP, messaggi del turno e riepilogo finale. |
| [client/js/record.js](client/js/record.js) | Carica e mostra il record su entrambe le pagine. |
| [style.css](client/css/style.css) e [img/](client/img/) | Stili, animazioni e immagini pixel art. |
| [server/app.js](server/app.js) | Configurazione Express, servizio di file del client, richieste HTTP e regole di gioco. |
| [package.json](package.json) e [pnpm-lock.yaml](pnpm-lock.yaml) | Configurazione del progetto, comando di avvio e versioni delle dipendenze. |
| [README.md](README.md) e [SPECIFICHE.md](SPECIFICHE.md) | Guida del progetto e traccia del laboratorio. |
| [arena-background.png](client/img/arena-background.png) | Sfondo pixel art condiviso da home e arena. |

### Funzioni e gestori

| Riferimento | Responsabilità |
| --- | --- |
| [`randomInt(min, max)`](server/app.js#L25) | Estrae un intero casuale, estremi inclusi. |
| [`createBadGuy()`](server/app.js#L30) | Estrae un tipo di mostro e ne inizializza gli HP. |
| [`badGuyDamage(game)`](server/app.js#L125) | Applica il contrattacco al giocatore. Usa una [funzione passata a `find()`](server/app.js#L127) per recuperare l'intervallo di danni del mostro. |
| [`damage(game, damage)`](server/app.js#L141) | Applica il danno al mostro e gestisce il contrattacco o la comparsa del mostro successivo. |
| [`app.listen()`](server/app.js#L248) | Avvia il server e stampa l'indirizzo nel terminale. |
| [Invio del form](client/js/index.js#L8) | Invia il nome al server e apre l'arena. |
| [`resumeGame()`](client/js/index.js#L34) | Verifica se c'è una partita attiva da riprendere. |
| [`loadRecord()`](client/js/record.js#L2) | Recupera il record globale e lo mostra in pagina. |
| [`updateActionButtons(game)`](client/js/game.js#L16) | Aggiorna la disponibilità dei comandi in base allo stato della partita e al mana. |
| [`showTurnMessage(message, shake)`](client/js/game.js#L25) | Mostra l'esito dell'azione del giocatore e l'eventuale contrattacco su righe distinte. |
| [`change(element, change)`](client/js/game.js#L51) | Evidenzia una variazione positiva o negativa di HP o MP. |
| [`renderGame(game, shake)`](client/js/game.js#L60) | Aggiorna mostro, giocatore, barre, messaggi e riepilogo finale. |
| [`loadBadGuy()`](client/js/game.js#L128) | Recupera lo stato della partita e lo passa a [`renderGame()`](client/js/game.js#L60). |
| [Abbandono della partita](client/js/game.js#L152) | Chiede conferma e invia la richiesta di abbandono. |
| [`playTurn(endpoint)`](client/js/game.js#L169) | Invia la richiesta dell'azione scelta e aggiorna lo stato mostrato. |
| [Pulsante Attacco](client/js/game.js#L189), [Magia](client/js/game.js#L190) e [Cura](client/js/game.js#L191) | Passano a [`playTurn()`](client/js/game.js#L169) la rotta dell'azione selezionata. |

I gestori delle richieste HTTP sono collegati nella tabella degli [endpoint](#endpoint-http). I tre middleware sono collegati nell'[ordine di esecuzione](#modus-operandi-di-express).

## Comunicazione client-server e middleware

La directory **client** contiene il codice in esecuzione nel browser. Legge il form e i clic, invia richieste al server con [`fetch()`](client/js/index.js#L16) e aggiorna gli elementi HTML. Il **server** è il processo Node.js. Express, in quanto middleware, associa le richieste ai gestori in base a metodo e percorso utilizzati. Il gestore legge i dati della richiesta (`req`), applica le regole e invia la risposta (`res`).

### Modus Operandi di Express

Il meccanismo di **middleware** figura tramite [`app.use()`](server/app.js#L40) che può preparare la richiesta per il gestore successivo oppure rispondere direttamente. In [app.js](server/app.js) Express esegue questi passaggi nell'ordine in cui sono registrati.

| Middleware | Cosa fa in Monster Arena |
| --- | --- |
| [`express.json()`](server/app.js#L40) | Interpreta il corpo delle richieste con `Content-Type: application/json`. In [`POST /start`](server/app.js#L58) rende accessibile `req.body.name`. |
| [`cookieParser()`](server/app.js#L43) | Legge l'header `Cookie` della richiesta e rende disponibile `req.cookies.gameId`. Il gestore usa questo valore per cercare la partita. |
| [`express.static(...)`](server/app.js#L46) | Serve i file di [`client/`](client/) per le richieste di pagina e risorse. Quando la richiesta continua oltre il middleware statico, Express cerca la rotta corrispondente. |

### Dall'avvio al primo turno

1. All'avvio il browser richiede [`GET /`](server/app.js#L46) ricevendo in output la home. Carica JavaScript, CSS e le risorse referenziate dalla pagina. La funzione [`resumeGame()`](client/js/index.js#L34) interroga [`GET /state`](server/app.js#L105) e [`loadRecord()`](client/js/record.js#L2) interroga [`GET /record`](server/app.js#L51).
2. Se c'è una partita `playing`, la home apre automaticamente [`/game.html`](client/game.html). Con una risposta `404` per partita assente o con uno stato `lost`, viene invece abilitato il form di primo avvio. Il campo del nome è obbligatorio e accetta al massimo 30 caratteri. Il gestore di avvio usa direttamente il valore ricevuto in `req.body.name`.
3. Al submit [`index.js`](client/js/index.js) usa [`event.preventDefault()`](client/js/index.js#L11) e invia [`POST /start`](server/app.js#L58). [`JSON.stringify()`](client/js/index.js#L19) converte il nome nel corpo JSON. [`express.json()`](server/app.js#L40) lo legge e il gestore crea la partita, la inserisce nella `Map` del server e risponde con lo stato JSON e l'header `Set-Cookie`. Il browser salva il cookie. Dopo aver verificato `reply.ok`, lo script apre [`/game.html`](client/game.html).
4. Su [`game.html`](client/game.html), [`loadBadGuy()`](client/js/game.js#L128) chiede [`GET /state`](server/app.js#L105). Il browser include il cookie nella richiesta allo stesso server. [`cookieParser()`](server/app.js#L43) prepara `req.cookies` e la rotta recupera lo stato con [`games.get(req.cookies.gameId)`](server/app.js#L106). Il browser legge il JSON con [`reply.json()`](client/js/game.js#L141) e [`renderGame()`](client/js/game.js#L60) aggiorna la schermata.
5. Premendo un comando, [`playTurn()`](client/js/game.js#L169) disabilita temporaneamente i pulsanti e invia un `POST` a [`/attack`](server/app.js#L170), [`/magic`](server/app.js#L192) o [`/heal`](server/app.js#L217) a seconda del contesto. Il server controlla l'esistenza della partita, lo stato `playing` e il mana richiesto. Applica il turno sul server e risponde con lo stato aggiornato. Il client esegue nuovamente [`renderGame()`](client/js/game.js#L60), aggiorna il record e riabilita i comandi disponibili. Pagina e barre si aggiornano senza ricaricare il documento. Per mostrare le variazioni di HP e MP e animare il mostro colpito, [`renderGame()`](client/js/game.js#L60) confronta lo stato ricevuto con quello mostrato nel turno precedente.

Il percorso relativo usa la stessa origine della pagina. Il browser aggiunge il cookie `gameId`. La richiesta di attacco ha il metodo `POST` e un corpo vuoto, perché al server basta il cookie per individuare la partita e il percorso per scegliere l'azione. Premendo il pulsante è invece [`playTurn()`](client/js/game.js#L169) a passare lo stato ricevuto a [`renderGame()`](client/js/game.js#L60).

### Cookie, partite e record

- **Browser.** Il cookie `gameId` contiene l'identificativo generato con data, ora, nome del giocatore e un suffisso casuale di quattro caratteri. `HttpOnly` lascia al browser la gestione dell'invio senza esporre il cookie al JavaScript della pagina. `SameSite=Strict` limita l'invio del cookie al contesto dello stesso sito.
- **Server.** La `Map` contiene i dati delle singole partite, indicizzati da `gameId`. Due profili del browser con cookie distinti possono giocare in modo indipendente. Due schede dello stesso profilo usano il cookie condiviso per quell'indirizzo.
- **Abbandono.** Dopo la conferma, [`POST /quit`](server/app.js#L117) rimuove la partita dalla `Map` e indica al browser di cancellare il cookie tramite [`res.clearCookie()`](server/app.js#L120). Ricevuta la conferma di successo, il client torna alla home.
- **Record globale.** È un oggetto condiviso dal processo server con `name` e `kills`. Si aggiorna non appena un giocatore supera il record precedente. All'avvio vale `{"name":"","kills":0}`. Partite e record sono in memoria e si azzerano al riavvio del server.

## Endpoint HTTP

| Metodo e percorso | Input | Risposta in caso di successo |
| --- | --- | --- |
| [`POST /start`](server/app.js#L58) | Corpo JSON `{"name":"Mario"}` | Stato iniziale e header `Set-Cookie` con `gameId`. |
| [`GET /state`](server/app.js#L105) | Cookie `gameId` | Stato della partita associata. |
| [`POST /attack`](server/app.js#L170) | Cookie `gameId` | Stato aggiornato dopo l'attacco. |
| [`POST /magic`](server/app.js#L192) | Cookie `gameId` | Stato aggiornato dopo la magia. |
| [`POST /heal`](server/app.js#L217) | Cookie `gameId` | Stato aggiornato dopo la cura. |
| [`POST /quit`](server/app.js#L117) | Cookie `gameId` | `{"success":true}` e header per cancellare il cookie. |
| [`GET /record`](server/app.js#L51) | - | Record globale, ad esempio `{"name":"Mario","kills":3}`. |

Le rotte di stato e combattimento rispondono `404` se il cookie non identifica una partita in memoria. Le rotte di combattimento rispondono `400` se la partita è terminata oppure se mancano gli MP per l'azione richiesta. In questi casi lo stato rimane invariato. Il client legge `reply.ok` perché [`fetch()`](client/js/index.js#L16) può ricevere una risposta HTTP anche quando il server segnala un errore. In una generica richiesta giocatore <-> server `status` passa da `playing` a `lost` quando gli HP del giocatore arrivano a zero mentre `message` riporta l'esito del turno.

## Regole del gioco

Si parte con **100 HP**, **60 MP** e **0 mostri sconfitti**. La scelta del mostro, i danni e la cura vengono calcolati dal server. [`randomInt(min, max)`](server/app.js#L25) può estrarre entrambi gli estremi.

| Azione | Effetto |
| --- | --- |
| **Attacco** | Infligge 10–18 danni e recupera 5 MP. |
| **Magia** | Infligge 25–35 danni e consuma 15 MP. |
| **Cura** | Recupera 25–35 HP, fino al massimo di 100 HP, e consuma 20 MP. |

Il contrattacco avviene dopo un'azione valida se il mostro è ancora vivo. Cura ripristina gli HP prima del contrattacco. Sconfiggere il mostro aggiunge un punto, restituisce 10 MP e fa comparire un nuovo mostro casuale, anche dello stesso tipo. Gli MP si fermano a 60. Quando gli HP scendono a zero, la pagina disabilita i comandi e mostra il punteggio finale e il collegamento ad una **Nuova partita**.

| Mostro | HP | Danni per contrattacco |
| --- | ---: | ---: |
| [Slime](client/img/slime-pixel.png) | 30 | 5–9 |
| [Skeleton](client/img/skeleton-pixel.png) | 40 | 6–11 |
| [Goblin](client/img/goblin-pixel.png) | 50 | 8–13 |
| [Troll](client/img/troll-pixel.png) | 60 | 9–15 |
| [Orc](client/img/orc-pixel.png) | 70 | 11–17 |

## Risorse

- [SPECIFICHE.md](SPECIFICHE.md) contiene la consegna del laboratorio.
- Lo sfondo dell’arena e gli sprite di Goblin, Orc, Skeleton e Troll sono stati generati con IA generativa. La provenienza dello sprite di Slime non è verificata.
