import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, "public");
const port = Number(process.env.PORT || 3000);

const matches = [
  { id: 1, sport: "Football", league: "Premier League", home: "North London", away: "Manchester", homeScore: 2, awayScore: 1, minute: "72'", status: "LIVE" },
  { id: 2, sport: "Basketball", league: "Metro League", home: "City Bears", away: "Coast Stars", homeScore: 88, awayScore: 84, minute: "Q4", status: "LIVE" },
  { id: 3, sport: "Cricket", league: "World Cup", home: "Redbacks", away: "Blue Lions", homeScore: "184/4", awayScore: "Yet to bat", minute: "28.2", status: "LIVE" },
  { id: 4, sport: "Hockey", league: "National League", home: "Frost", away: "Thunder", homeScore: 3, awayScore: 2, minute: "12:40", status: "LIVE" },
];

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/api/matches") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({
      mode: "demo",
      data: matches,
      failed: [],
    }));
    return;
  }

  let relativePath = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  relativePath = path.normalize(relativePath).replace(/^(\.\.(\/|\\|$))+/, "");
  const filePath = path.join(publicDir, relativePath);

  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const content = await readFile(filePath);
    res.writeHead(200, { "Content-Type": mimeTypes[path.extname(filePath)] || "application/octet-stream" });
    res.end(content);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`LIVEZONE running at http://localhost:${port}`);
});
