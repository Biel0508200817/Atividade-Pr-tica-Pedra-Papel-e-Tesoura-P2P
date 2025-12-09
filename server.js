// server.js
const WebSocket = require('ws');
const fs = require('fs');

const wss = new WebSocket.Server({ port: 8080 });

let players = [];
let matches = [];

// 🔹 Função CRUD: Salvar dados em arquivo JSON
function saveData() {
    const data = { players, matches };
    fs.writeFileSync("database.json", JSON.stringify(data, null, 2));
}

// 🔹 CRUD: Carregar dados ao iniciar servidor
if (fs.existsSync("database.json")) {
    const data = JSON.parse(fs.readFileSync("database.json"));
    players = data.players || [];
    matches = data.matches || [];
}

wss.on("connection", ws => {
    console.log("Novo jogador conectado...");

    ws.on("message", msg => {
        const data = JSON.parse(msg);

        // 🔸 Registrar jogador (CRUD CREATE)
        if (data.type === "register") {
            const player = { id: Date.now(), name: data.name, score: 0 };
            players.push(player);
            saveData();
            ws.player = player;
            ws.send(JSON.stringify({ type: "registered", player }));
        }

        // 🔸 Receber jogada e repassar para o oponente
        if (data.type === "play") {
            broadcast(JSON.stringify({
                type: "opponentPlay",
                player: ws.player.name,
                move: data.move
            }), ws);
        }

        // 🔸 Registrar resultado (CRUD UPDATE)
        if (data.type === "matchResult") {
            matches.push({
                p1: data.p1,
                p2: data.p2,
                winner: data.winner,
                date: new Date().toISOString()
            });

            // Atualiza pontuação
            const winner = players.find(p => p.name === data.winner);
            if (winner) winner.score++;

            saveData();
        }

        // 🔸 Retornar histórico (CRUD READ)
        if (data.type === "history") {
            ws.send(JSON.stringify({ type: "history", matches }));
        }
    });

    ws.on("close", () => {
        console.log("Jogador desconectado");
    });
});

// 🔹 Enviar mensagem para todos menos o remetente
function broadcast(message, except) {
    wss.clients.forEach(client => {
        if (client !== except && client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    });
}

console.log("Servidor WebSocket rodando em ws://localhost:8080");
