/* funzione di utilità per recuperare e mostrare il record globale */
async function loadRecord() {
    const recordTxt = document.getElementById("record");

    try {
        const reply = await fetch("/record");

        if (!reply.ok) {
            throw new Error("Errore nel recupero del record globale!");
        }

        const record = await reply.json();

        if (record.name === "") {
            recordTxt.textContent = "—";
        } else {
            recordTxt.textContent = record.name + " · " + record.kills;
        }
    } catch (err) {
        recordTxt.textContent = "Attualmente non disponibile";
    }
}
