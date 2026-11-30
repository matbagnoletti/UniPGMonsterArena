/* gestione pagina di index e form per avvio partita */

const form = document.getElementById("start-form");
const player = document.getElementById("player-name");
const btn = form.querySelector('button[type="submit"]');
const msg = document.getElementById("start-msg");

form.addEventListener("submit", async (event) => {

    /* blocco dell'invio standard della form */
    event.preventDefault();
    btn.disabled = true;
    msg.hidden = true;

    try {
        const reply = await fetch("/start", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({name: player.value})
        });

        if (!reply.ok) {
            throw new Error("Errore nel collegamento al server!");
        }

        window.location.href = "/game.html";
    } catch (err) {
        msg.hidden = false;
        msg.textContent = "Impossibile avviare la partita! Riprova più tardi.";
        btn.disabled = false;
    }
})

async function resumeGame() {
    try {
        const reply = await fetch("/state");

        if (reply.status === 404) {
            btn.disabled = false;
            return;
        }

        if (!reply.ok) {
            throw new Error("Errore nel recupero della partita!");
        }

        const game = await reply.json();

        if (game.status === "playing") {
            window.location.href = "/game.html";
            return;
        }

        if (game.status === "lost") {
            btn.disabled = false;
            return;
        }

        throw new Error("Stato della partita non valido!");
    } catch (err) {
        msg.hidden = false;
        msg.textContent = "Impossibile verificare il progresso della partita! Prova a ricaricare la pagina.";
    }
}

void resumeGame();
void loadRecord();