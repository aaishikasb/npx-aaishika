#!/usr/bin/env node

import { execFile } from "node:child_process";
import { on } from "node:events";
import { clearScreenDown, cursorTo, emitKeypressEvents, moveCursor } from "node:readline";
import { promisify } from "node:util";
import chalk from "chalk";
import boxen from "boxen";
import { categories } from "./discoveries.js";

const { stdin, stdout } = process;
const interactive = stdin.isTTY && stdout.isTTY && process.env.TERM !== "dumb";
const previous = new Map();

function introduce() {
    console.log(`\n${chalk.bold.cyan("Hey, I'm Aaishika.")}
I build things and get distracted by interesting side quests.

More of me → ${chalk.cyan.underline("https://links.aaishika.com")}\n`);
}

function help() {
    console.log("Let me send you down a rabbit hole.\n");
    for (const category of categories) {
        console.log(`  ${category.name.padEnd(10)} ${category.description}`);
    }
    console.log("\nUsage: npx aaishika [fossil|underdog|oddity]\n");
}

async function choose(labels, back = null) {
    let selected = 0;
    let rendered = false;
    const wasRaw = stdin.isRaw;
    const keys = on(stdin, "keypress", { close: ["end"] });
    const draw = () => {
        if (rendered) {
            moveCursor(stdout, 0, -(labels.length + 2));
            cursorTo(stdout, 0);
            clearScreenDown(stdout);
        }
        const width = Math.max(1, (stdout.columns || 80) - 1);
        for (const [index, label] of labels.entries()) {
            const line = `${index === selected ? "❯" : " "} ${index + 1}  ${label}`.slice(0, width);
            console.log(index === selected ? chalk.bold.cyan(line) : line);
        }
        console.log(`\n${chalk.gray("↑/↓ move · enter or 1–3 choose · esc back · q quit".slice(0, width))}`);
        rendered = true;
    };

    try {
        stdin.setRawMode(true);
        stdin.resume();
        draw();
        for await (const [, key] of keys) {
            if (key.name === "q" || (key.ctrl && ["c", "d"].includes(key.name))) return null;
            if (key.name === "escape") return back;
            if (key.name === "return") return selected;
            if (/^[1-3]$/.test(key.sequence)) return Number(key.sequence) - 1;
            if (key.name === "up" || key.name === "down") {
                selected = (selected + (key.name === "up" ? -1 : 1) + labels.length) % labels.length;
                draw();
            }
        }
        return null;
    } finally {
        await keys.return();
        stdin.setRawMode(wasRaw || false);
        stdin.pause();
    }
}

function discover(category) {
    const candidates = category.repos.filter(repo => repo !== previous.get(category.id));
    const repo = candidates[Math.floor(Math.random() * candidates.length)] || category.repos[0];
    previous.set(category.id, repo);
    const text = `${chalk.bold(repo.name)}\n${chalk.cyan(repo.hook)}\n\n${repo.story}`;
    console.log(`\n${boxen(text, {
        title: category.name,
        padding: 1,
        width: Math.min(72, stdout.columns || 80),
        borderStyle: "round",
        borderColor: "cyan",
    })}`);
    // Keep URLs outside the box so terminals can recognize the complete link.
    console.log(`${chalk.cyan.underline(`https://github.com/${repo.name}`)}\n`);
    return repo;
}

async function openRepo(repo) {
    const url = `https://github.com/${repo.name}`;
    const [command, args] = process.platform === "darwin"
        ? ["open", [url]]
        : process.platform === "win32"
            ? ["rundll32.exe", ["url.dll,FileProtocolHandler", url]]
            : ["xdg-open", [url]];
    try {
        await promisify(execFile)(command, args, { timeout: 10000 });
    } catch {
        console.log(`\nCouldn't open a browser. You can copy this link:\n${url}\n`);
    }
}

async function main() {
    const args = process.argv.slice(2);
    const category = categories.find(item => item.id === args[0]);
    if (args.length > 1 || (args.length === 1 && !category && !["--help", "-h"].includes(args[0]))) {
        console.error("Choose fossil, underdog, or oddity. Use --help for usage.");
        process.exitCode = 1;
        return;
    }

    introduce();
    if (args.includes("--help") || args.includes("-h") || (!interactive && !category)) {
        help();
        return;
    }
    if (!interactive) {
        discover(category);
        return;
    }

    emitKeypressEvents(stdin);
    let selection = category ? categories.indexOf(category) : undefined;
    while (true) {
        if (selection === undefined) {
            console.log("Let me send you down a rabbit hole.\n");
            selection = await choose(categories.map(item => `${item.name.padEnd(10)} ${item.description}`));
        }
        if (selection === null) return;
        let repo = discover(categories[selection]);
        while (true) {
            const action = await choose(["Another", "Open in browser", "Back"], 2);
            if (action === null) return;
            if (action === 2) break;
            if (action === 0) repo = discover(categories[selection]);
            if (action === 1) await openRepo(repo);
        }
        selection = undefined;
    }
}

await main().catch(error => {
    console.error(`Couldn't finish this side quest: ${error.message}`);
    process.exitCode = 1;
});
