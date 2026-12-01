// Print a page to PDF over the Chrome DevTools Protocol (Node 22+, no dependencies).
// Usage: node print-pdf.mjs <url> <out.pdf> <widthPx> <heightPx>
// Waits for reveal.js to finish its print layout (.pdf-page elements), then prints
// with backgrounds at exactly widthPx x heightPx per page.
import { spawn } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [url, out, w = "1280", h = "720"] = process.argv.slice(2);
const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const port = 9333;
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", `--remote-debugging-port=${port}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), "gm-pdf-"))}`, "about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));

try {
  let targets;
  for (let i = 0; i < 50 && !targets; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { await sleep(200); }
  }
  const page = targets.find(t => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener("open", r, { once: true }));
  let id = 0; const pending = new Map();
  ws.addEventListener("message", e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  });
  const send = (method, params = {}) => new Promise(res => {
    const n = ++id; pending.set(n, res); ws.send(JSON.stringify({ id: n, method, params }));
  });

  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url });
  // Wait for fonts and for reveal's print layout.
  for (let i = 0; i < 100; i++) {
    const r = await send("Runtime.evaluate", { expression:
      "document.fonts.status === 'loaded' && document.querySelectorAll('.pdf-page').length", returnByValue: true });
    if (r.result?.result?.value > 0) break;
    await sleep(200);
  }
  await sleep(1000);
  const pdf = await send("Page.printToPDF", {
    printBackground: true, preferCSSPageSize: false,
    paperWidth: +w / 96, paperHeight: +h / 96,
    marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0,
  });
  if (!pdf.result) throw new Error(JSON.stringify(pdf.error));
  writeFileSync(out, Buffer.from(pdf.result.data, "base64"));
  ws.close();
} finally {
  proc.kill();
}
