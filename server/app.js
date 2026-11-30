const express = require("express");

/* gestione cookies */
const cookieParser = require("cookie-parser");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

/* def init di gioco */
const games = new Map();
const record = {name: "", kills: 0};

const badGuys = [
    { name: "Slime", maxHP: 30, minDamage: 5, maxDamage: 9 },
    { name: "Skeleton", maxHP: 40, minDamage: 6, maxDamage: 11 },
    { name: "Goblin", maxHP: 50, minDamage: 8, maxDamage: 13 },
    { name: "Troll", maxHP: 60, minDamage: 9, maxDamage: 15 },
    { name: "Orc", maxHP: 70, minDamage: 11, maxDamage: 17 }
];

/* danno casuale
*
* Math.random() genera un valore < 1.0
* Math.floor() arrotonda SEMPRE per difetto (+1 necessario) */
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/* generazione casuale di un mostro */
function createBadGuy() {
    const badGuy = badGuys[randomInt(0, badGuys.length - 1)];
    return {
        name: badGuy.name,
        HP: badGuy.maxHP,
        maxHP: badGuy.maxHP
    };
}

/* json con Express in req.body */
app.use(express.json());

/* utilizzo dei cookies */
app.use(cookieParser());

/* middleware */
app.use(express.static(__dirname + "/../client"));

/* rotte disponibili */

/* GET /record */
app.get("/record", (req, res) => {
    res.json(record);
})

/* POST /start
*
* inizializza una nuova partita*/
app.post("/start", (req, res) => {
    const player = req.body.name;
    /* oggetto rappresentativo di un gioco */
    const game = {
        name: player,
        HP: 100,
        maxHP: 100,
        mana: 60,
        maxMana: 60,
        kills: 0,
        status: "playing",
        badGuy: createBadGuy(),
        message: "Partita iniziata!"
    };

    /* generazione di un ID univoco */
    const now = new Date();
    const date = now.toLocaleDateString("it-IT", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    }).replaceAll("/", "-");
    const time = now.toLocaleTimeString("it-IT", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    }).replaceAll(":", "-");

    let gameId;
    do {
        const end = Math.floor(Math.random() * 36 ** 4)
            .toString(36)
            .padStart(4, "0");

        gameId = `${date}_${time}_${player}_${end}`;
    } while (games.has(gameId));

    games.set(gameId, game);
    res.cookie("gameId", gameId, {httpOnly: true, sameSite: "Strict"});

    res.json(game)
})

/* GET /state
*
* restituisce i dati della partita corrente */
app.get("/state", (req, res) => {
    const game = games.get(req.cookies.gameId);

    if (game === undefined) return res.status(404).json({ message: "Partita non trovata!" });

    res.json(game);
})

/* POST /quit
*
* termina anticipatamente la partita corrente.
* richiede l'eliminazione del cookie con l'id lato client e l'id in memoria (Map) lato server */
app.post("/quit", (req, res) => {
    const gameId = req.cookies.gameId;
    games.delete(gameId);
    res.clearCookie("gameId", { httpOnly: true, sameSite: "Strict" });
    res.json({ success: true });
});

/* funzione di utilità per applicare il contrattacco */
function badGuyDamage(game) {
    const currentBadGuy = game.badGuy;
    const type = badGuys.find((item) => item.name === currentBadGuy.name);
    const counterDamage = randomInt(type.minDamage, type.maxDamage);

    game.HP -= counterDamage;
    game.message += `\n${currentBadGuy.name} ti colpisce per ${counterDamage} danni.`;

    if (game.HP <= 0) {
        game.HP = 0;
        game.status = "lost";
        game.message += " Sei stato sconfitto!";
    }
}

/* funzione di utilità per applicare il danno generato al mostro corrente */
function damage(game, damage) {
    const currentBadGuy = game.badGuy;
    const remainingHP = currentBadGuy.HP - damage;
    /* mostro sconfitto, oppure (else) ancora in vita */
    if (remainingHP <= 0) {
        game.kills += 1;
        game.mana += 10;
        /* generazione automatica nuovo mostro */
        game.badGuy = createBadGuy();
        game.message = `Hai sconfitto ${currentBadGuy.name}. Arriva ${game.badGuy.name}!\n`;

        if (game.kills > record.kills) {
            record.name = game.name;
            record.kills = game.kills;
        }
    } else {
        currentBadGuy.HP = remainingHP;
        game.message = `Infliggi ${damage} danni.`;
        badGuyDamage(game);
    }

    if (game.mana > game.maxMana) {
        game.mana = game.maxMana;
    }
}

/* POST /attck
*
* meccanismo di attacco player vs mostro */
app.post("/attack", (req, res) => {
    const game = games.get(req.cookies.gameId);

    if (game === undefined) {
        return res.status(404).json({ message: "Partita non trovata!" });
    }

    if (game.status !== "playing") {
        return res.status(400).json({ message: "La partita è terminata!" });
    }

    /* valori standard definiti dal Professore */
    const attackDamage = randomInt(10, 18);
    game.mana += 5;
    damage(game, attackDamage);

    res.json(game);
});

/* POST /magic
*
* meccanismo per la magia */
app.post("/magic", (req, res) => {
    const game = games.get(req.cookies.gameId);

    if (game === undefined) {
        return res.status(404).json({ message: "Partita non trovata!" });
    }

    if (game.status !== "playing") {
        return res.status(400).json({ message: "La partita è terminata!" });
    }

    /* valore standard definito dal Professore */
    if (game.mana < 15) {
        return res.status(400).json({ message: "Mana insufficiente per usare Magia!" });
    }

    game.mana -= 15;
    damage(game, randomInt(25, 35));

    res.json(game);
});

/* POST /heal
*
* meccanismo per la guarigione del player */
app.post("/heal", (req, res) => {
    const game = games.get(req.cookies.gameId);

    if (game === undefined) {
        return res.status(404).json({ message: "Partita non trovata!" });
    }

    if (game.status !== "playing") {
        return res.status(400).json({ message: "La partita è terminata!" });
    }

    if (game.mana < 20) {
        return res.status(400).json({ message: "Mana insufficiente per usare Cura!" });
    }

    /* valore standard definito dal Professore */
    game.mana -= 20;
    const previousHP = game.HP;
    game.HP += randomInt(25, 35);

    if (game.HP > game.maxHP) {
        game.HP = game.maxHP;
    }

    game.message = `Recuperi ${game.HP - previousHP} HP.`;
    badGuyDamage(game);

    res.json(game);
});

/* avvio del server */
app.listen(PORT, () => {
    console.log(`Server attivo su http://localhost:${PORT}`);
});
