let ws = new WebSocket("ws://localhost:8080");
let playerName = "";
let opponentMove = "";

ws.onmessage = msg => {
    const data = JSON.parse(msg.data);

    if (data.type === "registered") {
        document.getElementById("login").classList.add("hidden");
        document.getElementById("game").classList.remove("hidden");
        document.getElementById("playerName").innerText = "Jogador: " + data.player.name;
    }

    if (data.type === "opponentPlay") {
        opponentMove = data.move;
        document.getElementById("opponentMove").innerText =
            `Oponente jogou: ${data.move}`;
    }

    if (data.type === "history") {
        document.getElementById("history").innerText =
            JSON.stringify(data.matches, null, 2);
    }
};

function registerPlayer() {
    playerName = document.getElementById("name").value;
    ws.send(JSON.stringify({ type: "register", name: playerName }));
}

function sendPlay(move) {
    ws.send(JSON.stringify({ type: "play", move }));
    checkWinner(move, opponentMove);
}

function checkWinner(p1, p2) {
    if (!p2) return;

    let winner = "empate";

    if (
        (p1 === "pedra" && p2 === "tesoura") ||
        (p1 === "tesoura" && p2 === "papel") ||
        (p1 === "papel" && p2 === "pedra")
    ) {
        winner = playerName;
    } else if (p1 !== p2) {
        winner = "oponente";
    }

    document.getElementById("result").innerText =
        "Resultado: " + winner;

    ws.send(JSON.stringify({
        type: "matchResult",
        p1: playerName,
        p2: "oponente",
        winner
    }));

    opponentMove = "";
}

function getHistory() {
    ws.send(JSON.stringify({ type: "history" }));
}
