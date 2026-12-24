import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

mkdirSync("dist", {recursive:true});
const page = readFileSync("index.html","utf8")
  .replace(/<a href="\/">Website.*?<\/a>/, '<button id="resetDemo" class="light">Reset demo</button>')
  .replace("<main>", `<main>
    <aside style="border-radius:16px;padding:15px;background:#e1ecff;color:#143f85">
    <b>Client demo Â· Sample data</b><br>Explore with sample details only. Changes stay in this browser.
    Payments, messages and dispatch are simulated. Live GPS is off.</aside>
    <script src="demo.js"></script>`)
  .replace(/async function send\(action,[\s\S]*?async function refresh/, "const send = demoAction;\n      async function refresh")
  .replace(/<label>Authenticator code.*?<\/label>/, "")
  .replace('minlength="10" required', 'autocomplete="current-password" required')
  .replace("Staff sign in", "Demo sign in")
  .replace('Quoted: ["Rejected"]', 'Quoted: ["Authorized", "Rejected"]')
  .replace('s === "Confirmed" ?', 's === "Authorized" ? "Simulate customer approval" : s === "Confirmed" ?')
  .replace("Link expired. Renew to resume tracking.", "Demo trip Â· No rider contacted.")
  .replace(/<p data-gps=.*?<\/p>/, "")
  .replace("Replace rider link","Change demo rider")
  .replace('"Sign out"','"Exit demo"');
if (page.includes('fetch(') || page.includes('name="code"') || !page.includes('name="password"') || !page.includes("const send = demoAction"))
  throw Error("Check demo isolation before publishing");
writeFileSync("dist/index.html", page);
writeFileSync("dist/demo.js", readFileSync("demo.js"));

