const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";
const DATA_FILE = path.join(__dirname, "sync-data.json");

function withCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,PUT,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,x-admin-token");
}

function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    return { players: [] };
  }

  try {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.players)) {
      return parsed;
    }
    return { players: [] };
  } catch {
    return { players: [] };
  }
}

function writeData(players) {
  const payload = {
    players: Array.isArray(players) ? players : [],
    updatedAt: new Date().toISOString()
  };
  fs.writeFileSync(DATA_FILE, JSON.stringify(payload, null, 2), "utf8");
}

function sendJson(res, statusCode, data) {
  withCors(res);
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let chunks = "";
    req.on("data", (chunk) => {
      chunks += chunk;
      if (chunks.length > 2_000_000) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      if (!chunks) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(chunks));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  if (req.method === "OPTIONS") {
    withCors(res);
    res.statusCode = 204;
    res.end();
    return;
  }

  if (url.pathname === "/health" && req.method === "GET") {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (url.pathname === "/api/players" && req.method === "GET") {
    const data = readData();
    sendJson(res, 200, data);
    return;
  }

  if (url.pathname === "/api/players" && req.method === "PUT") {
    if (ADMIN_TOKEN) {
      const provided = String(req.headers["x-admin-token"] || "");
      if (provided !== ADMIN_TOKEN) {
        sendJson(res, 401, { error: "Unauthorized" });
        return;
      }
    }

    try {
      const body = await parseBody(req);
      const players = Array.isArray(body) ? body : body.players;
      if (!Array.isArray(players)) {
        sendJson(res, 400, { error: "Body must include players array" });
        return;
      }

      writeData(players);
      sendJson(res, 200, { ok: true, count: players.length });
      return;
    } catch (error) {
      sendJson(res, 400, { error: error.message || "Invalid request body" });
      return;
    }
  }

  sendJson(res, 404, { error: "Not found" });
});

server.listen(PORT, HOST, () => {
  console.log(`LaFriends sync server running at http://${HOST}:${PORT}`);
});
