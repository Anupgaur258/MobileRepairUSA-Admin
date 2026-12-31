import { createServer, request } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const port = Number(process.env.ADMIN_PORT || 5181);
const local = "http://127.0.0.1:" + port;
const backend = new URL(process.env.BACKEND_URL || "http://localhost:4100");
const mode = process.argv[2];
const page = () => readFileSync(mode === "preview" ? "dist/index.html" : "index.html", "utf8");
if (mode === "build") {
  mkdirSync("dist", { recursive: true });
  writeFileSync("dist/index.html", page());
  process.exit(0);
}
if (backend.protocol !== "http:" || !["localhost","127.0.0.1"].includes(backend.hostname))
  throw Error("Use a local HTTP backend for development");

createServer((req, res) => {
  const fail = (code) => {
    res.writeHead(code, {"Content-Type":"application/json"});
    res.end(JSON.stringify({error: "Admin request failed. Check the backend connection."}));
  };
  if (req.headers.host !== new URL(local).host) return fail(403);
  if (mode === "preview" && page().includes('src="demo.js"')) {
    if (req.method !== "GET" || !["/", "/demo.js"].includes(req.url)) return fail(404);
    const script = req.url === "/demo.js";
    res.writeHead(200, {"Content-Type":script ? "text/javascript; charset=utf-8" : "text/html; charset=utf-8", "Cache-Control":"no-store"});
    return res.end(script ? readFileSync("dist/demo.js") : page());
  }
  if (req.url === "/" && req.method === "GET") {
    res.writeHead(200, {"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Frame-Options":"DENY"});
    return res.end(page().replace('href="/"', 'href="' + backend.origin + '/"'));
  }
  if (req.url === "/rider" && req.method === "GET") {
    res.writeHead(302, {Location:backend.origin + "/rider"});
    return res.end();
  }
  const media = (req.method === "GET" && ["/brand/share.png","/brand/logo.png"].includes(req.url)) || req.method === "GET" && /^\/media\/[a-z]+\/[\w-]+\/[a-f0-9-]+\.webp$/.test(req.url);
  if (!media && (req.url !== "/api" || req.method !== "POST")) return fail(404);
  if (!media && req.headers.origin !== local) return fail(403);
  const cookie = req.headers.cookie?.match(/(?:^|; *)fxadmin=([^;]+)/)?.[1];
  const upstream = request({
    hostname:"127.0.0.1", port:backend.port || 80, path:req.url, method:req.method,
    headers: {origin:backend.origin, "content-type":req.headers["content-type"] || "application/json",
      ...(req.headers["content-length"] ? {"content-length":req.headers["content-length"]} : {}), cookie:cookie ? "fx="+cookie : ""}
  }, reply => {
    const session = reply.headers["set-cookie"]?.[0];
    if (session) res.setHeader("Set-Cookie", session.replace(/^fx=/,"fxadmin="));
    res.writeHead(reply.statusCode, {"Content-Type":reply.headers["content-type"] || "application/json","Cache-Control":"no-store"});
    reply.pipe(res);
  });
  upstream.on("error", () => res.headersSent ? res.destroy() : fail(502));
  req.pipe(upstream);
}).listen(port, "127.0.0.1", () => console.log(local));
