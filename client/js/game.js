/* percorsi icone img(s) dei mostri */
const badGuysImg = {
    Slime: "img/slime-pixel.png",
    Skeleton: "img/skeleton-pixel.png",
    Goblin: "img/goblin-pixel.png",
    Troll: "img/troll-pixel.png",
    Orc: "img/orc-pixel.png"
};

/* bottoni azioni */
const attackBtn = document.getElementById("attack");
const magicBtn = document.getElementById("magic");
const healBtn = document.getElementById("heal");

/* funzione di utilità per l'utilizzo dei bottoni */
function updateActionButtons(game) {
    const playing = game !== undefined && game.status === "playing";

    attackBtn.disabled = !playing;
    magicBtn.disabled = !playing || game.mana < 15;
    healBtn.disabled = !playing || game.mana < 20;
}

/* funzione di utilità per mostrare l'azione e l'eventuale contrattacco */
function showTurnMessage(message, shake = false) {
    /* shake del mostro */
    const turnLog = document.getElementById("game-turn");
    turnLog.classList.toggle("game-turn-animate", false);

    /* una riga per il recap del player e una per il recap del mostro */
    const lines = message.split("\n");

    const playerLine = document.getElementById("game-message");
    const positive = lines.length > 1 && lines[0] !== "Recuperi 0 HP.";
    playerLine.classList.toggle("game-turn-positive", positive);

    const monsterLine = document.getElementById("game-counter-message");
    const counterText = lines[1] || "";

    playerLine.textContent = lines[0];
    monsterLine.textContent = counterText;
    monsterLine.hidden = counterText === "";

    if (shake) {
        void turnLog.offsetWidth;
        turnLog.classList.add("game-turn-animate");
    }
}

/* funzione di utilità per evidenziare una variazione di HP o MP */
function change(element, change) {
    element.classList.toggle("game-stat-gain", change > 0);
    element.classList.toggle("game-stat-loss", change < 0);
}

/* stato precedente del gioco */
let displayedGame;

/* funzione di utilità per il caricamento e l'aggiornamento della schermata di gioco */
function renderGame(game, shake = false) {
    const badGuy = game.badGuy.name;
    const immagine = document.querySelector(".game-art img");

    document.getElementById("monster-name").textContent = badGuy;
    immagine.src = badGuysImg[badGuy];
    immagine.alt = badGuy + " in pixel art";

    immagine.classList.toggle("game-monster-hit", false);

    /* SE
    * - lo shake è valido dopo un turno (non al caricamento della pagina)
    * - c'è uno stato precedente (displayedGame)
    * - il mostro non è stato ancora sconfitto (game.kills === displayedGame.kills)
    * - i nomi coincidono e gli HP sono diminuiti
    * ALLORA -> shake */
    if(shake && displayedGame !== undefined && game.kills === displayedGame.kills && game.badGuy.name === displayedGame.badGuy.name && game.badGuy.HP < displayedGame.badGuy.HP) {
        /* legge la larghezza dell'immagine dal browser e permette l'aggiornamento dell'attributo */
        void immagine.offsetWidth;
        immagine.classList.add("game-monster-hit");
    }

    /* barra grafica HP */
    const barHP = document.getElementById("game-hp");
    barHP.max = game.maxHP;
    barHP.value = game.HP;

    const hp = document.getElementById("game-hp-text");
    hp.textContent = game.HP + "/" + game.maxHP;

    /* barra grafica Mana */
    const MP = document.getElementById("game-mp");
    MP.max = game.maxMana;
    MP.value = game.mana;

    const mana = document.getElementById("game-mp-text");
    mana.textContent = game.mana + "/" + game.maxMana;

    /* variazione HP e mana */
    const diff = shake && displayedGame !== undefined;
    change(hp, diff ? game.HP - displayedGame.HP : 0);
    change(mana, diff ? game.mana - displayedGame.mana : 0);

    displayedGame = game;

    /* info giocatore */
    document.getElementById("game-player").textContent = game.name;
    document.getElementById("game-kills").textContent = game.kills;

    /* info mostro */
    document.getElementById("monster-hp").textContent = game.badGuy.HP + "/" + game.badGuy.maxHP;

    showTurnMessage(game.message, shake)

    /* riepilogo finale */
    const lost = game.status === "lost";
    const res = document.getElementById("game-result");

    res.hidden = !lost;
    quitBtn.hidden = lost;

    if (lost) {
        document.getElementById("final-score").textContent = game.kills;
    }
}

/* funzione di utilità per recuperare lo stato con GET /state
 * delega l'aggiornamento della schermata a renderGame, che si riusa anche dopo ogni turno */
async function loadBadGuy() {
    try {
        const reply = await fetch("/state");

        if (reply.status === 404) {
            showTurnMessage("Nessuna partita in corso!");
            return
        }

        if (!reply.ok) {
            throw new Error('Errore nel recupero della partita')
        }

        const game = await reply.json();
        renderGame(game);
        updateActionButtons(game);
    } catch (err) {
        showTurnMessage(err.message);
    }
}

/* gestione del quit della partita */
const quitBtn = document.getElementById("quit");

quitBtn.addEventListener("click", async () => {
    if (confirm("Vuoi abbandonare la partita? Perderai i progressi.")) {
        try {
            const reply = await fetch("/quit", {method: "POST"});

            if (!reply.ok) {
                throw new Error("Errore nel richiedere al server l'abbandono della partita!");
            }

            window.location.href = "/";
        } catch (err) {
            alert("Impossibile abbandonare la partita! Riprova più tardi.");
        }
    }
});

/* funzione principale per l'esecuzione delle azioni (endpoint) sulla base dei bottoni premuti */
async function playTurn(endpoint) {
    updateActionButtons();

    try {
        const reply = await fetch(endpoint, { method: "POST" });

        if (!reply.ok) {
            throw new Error("Impossibile eseguire l'azione.");
        }

        const game = await reply.json();
        renderGame(game, true);
        await loadRecord();
        updateActionButtons(game);
    } catch (err) {
        await loadBadGuy();
        showTurnMessage(err.message);
    }
}

attackBtn.addEventListener("click", () => playTurn("/attack"));
magicBtn.addEventListener("click", () => playTurn("/magic"));
healBtn.addEventListener("click", () => playTurn("/heal"));

/* output scartato */
void loadBadGuy();
void loadRecord();