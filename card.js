#!/usr/bin/env node
// Umair Ahmed — terminal card. Zero dependencies, runs on Node and Bun.
//   npx umair_ahmed        bunx umair_ahmed
// Also compiles to a standalone binary: bun build --compile card.mjs

const VERSION = "2.0.2";
const args = new Set(process.argv.slice(2));
const isTTY = Boolean(process.stdout.isTTY);
const useColor = isTTY && !args.has("--no-color") && !args.has("--plain") && !("NO_COLOR" in process.env);
const animate = isTTY && !args.has("--instant") && !args.has("--plain");

const LINKS = [
  { key: "w", label: "Web", text: "umair.dev", url: "https://umair.dev" },
  { key: "g", label: "GitHub", text: "github.com/ahmedu007", url: "https://github.com/ahmedu007" },
  { key: "l", label: "LinkedIn", text: "linkedin.com/in/umair170", url: "https://www.linkedin.com/in/umair170" },
  { key: "x", label: "X", text: "@umair170", url: "https://x.com/umair170" },
  { key: "e", label: "Email", text: "hello@umair.dev", url: "mailto:hello@umair.dev" },
];

if (args.has("--help") || args.has("-h") || args.has("--options")) {
  console.log(`umair170 v${VERSION} — Umair Ahmed's terminal card

Usage: npx umair170 [options]   (or: bunx umair170 · npx umair_ahmed)

Options:
  -i, --interactive  Press w/g/l/x/e to open a link, q to quit (default in a terminal)
      --no-interactive  Print the card and exit immediately
      --instant      Print everything at once, no line-by-line reveal
      --plain        No colour, no animation (also honours NO_COLOR)
      --json        Print the card data as JSON
  -h, --help         This help
  -v, --version      Version`);
  process.exit(0);
}
if (args.has("--version") || args.has("-v")) { console.log(VERSION); process.exit(0); }
if (args.has("--json")) {
  console.log(JSON.stringify({
    name: "Umair Ahmed",
    title: "Senior Mobile Application Engineer @ Hive",
    location: "Leeds, UK",
    stack: ["React", "React Native", "TypeScript", "iOS", "Android", "Web"],
    stats: { years: "8+", apps: "50+", users: "10M+" },
    links: Object.fromEntries(LINKS.map(l => [l.label.toLowerCase(), l.url])),
  }, null, 2));
  process.exit(0);
}

// --- tiny ANSI helpers (truecolor, coral accent to match umair.dev) ---
const esc = (code) => (useColor ? `\x1b[${code}m` : "");
const coral = (s) => `${esc("38;2;255;122;89")}${s}${esc("39")}`;
const ink = (s) => `${esc("38;2;244;244;240")}${s}${esc("39")}`;
const dim = (s) => `${esc("38;2;156;150;156")}${s}${esc("39")}`;
const bold = (s) => `${esc("1")}${s}${esc("22")}`;
// OSC 8 hyperlink: clickable in iTerm2, Windows Terminal, GNOME Terminal, etc.
const link = (text, url) => (isTTY ? `\x1b]8;;${url}\x1b\\${text}\x1b]8;;\x1b\\` : text);

const visible = (s) => s.replace(/\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g, "").replace(/\x1b\[[0-9;]*m/g, "");
const width = Math.max(44, Math.min(72, (process.stdout.columns || 80) - 2));
const inner = width - 4; // "│ " + content + " │"
const row = (content = "") =>
  `${dim("│")} ${content}${" ".repeat(Math.max(0, inner - visible(content).length))} ${dim("│")}`;
const border = (l, r, fill = "─") => dim(l + fill.repeat(width - 2) + r);

const prompt = (cmd) => `${coral("$")} ${ink(cmd)}`;
const out = (text) => `  ${dim(text)}`;

const lines = [
  border("╭", "╮"),
  row(`${coral("●")} ${dim("●")} ${dim("●")}  ${dim("umair@dev: ~")}`),
  border("├", "┤"),
  row(),
  row(prompt("whoami")),
  row(`  ${bold(ink("Umair Ahmed"))} ${dim("— Senior Mobile Application Engineer")}`),
  row(prompt("cat stack.txt")),
  row(out("React · React Native · TypeScript · iOS · Android · Web")),
  row(prompt("uptime")),
  row(out("8+ years · 50+ apps · 10M+ users reached")),
  row(prompt("echo $CURRENT_ROLE")),
  row(out("Hive — senior mobile engineering, remote UK")),
  row(prompt("cat credentials.txt")),
  row(out("PSM I (Scrum.org) · English / Urdu · Leeds, UK")),
  row(),
  ...LINKS.map(({ label, text, url }) =>
    row(`  ${coral(label.padEnd(9))} ${link(ink(text), url)}`)),
  row(),
  row(`  ${dim("Card:")}  ${ink("npx umair_ahmed")} ${dim("·")} ${ink("bunx umair170")}`),
  row(`  ${dim("Try:")}   ${ink("npx umair170 --json")} ${dim("· --help for all options")}`),
  row(),
  border("╰", "╯"),
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const line of lines) {
  console.log(line);
  if (animate) await sleep(38);
}

if (isTTY && process.stdin.isTTY && !args.has("--no-interactive") && !args.has("--plain")) {
  console.log(dim("\n  Press w / g / l / x / e to open a link, q to quit."));
  const { spawn } = await import("node:child_process");
  const opener = process.platform === "darwin" ? "open"
    : process.platform === "win32" ? "cmd" : "xdg-open";
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.on("data", (buf) => {
    const key = buf.toString().toLowerCase();
    const hit = LINKS.find((l) => l.key === key);
    if (hit) {
      const cmdArgs = process.platform === "win32" ? ["/c", "start", "", hit.url] : [hit.url];
      spawn(opener, cmdArgs, { detached: true, stdio: "ignore" }).unref();
      console.log(`  ${coral("↗")} ${hit.url}`);
    }
    if (key === "q" || buf[0] === 3 || buf[0] === 27) { // q, Ctrl-C or Esc
      process.stdin.setRawMode(false);
      process.exit(0);
    }
  });
}
