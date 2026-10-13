import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { categories } from "../bin/discoveries.js";

const cwd = new URL("../", import.meta.url);
const env = { ...process.env, NO_COLOR: "1", TERM: "xterm-256color" };
delete env.FORCE_COLOR;
const run = (...args) => spawnSync(process.execPath, ["bin/index.js", ...args], {
    cwd, env, encoding: "utf8", timeout: 5000,
});

for (const args of [[], ["--help"], ["-h"]]) {
    const result = run(...args);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /https:\/\/links\.aaishika\.com/);
    for (const category of categories) assert.ok(result.stdout.includes(category.name));
    assert.ok(!result.stdout.includes("\x1b["), "Piped output should not contain ANSI controls");
}
for (const category of categories) {
    const result = run(category.id);
    assert.equal(result.status, 0, result.stderr);
    const links = result.stdout.match(/https:\/\/github\.com\/[^\s]+/g);
    assert.equal(links?.length, 1);
    assert.ok(category.repos.some(repo => links[0] === `https://github.com/${repo.name}`));
    for (const repo of category.repos) assert.match(repo.name, /^[\w.-]+\/[\w.-]+$/);
}
assert.equal(run("unknown").status, 1);
assert.equal(run("fossil", "extra").status, 1);

// Drive the real keypress loop through pipes; stub only the terminal and browser.
const preload = `
    import cp from "node:child_process";
    import { syncBuiltinESMExports } from "node:module";
    process.stdin.isTTY = process.stdout.isTTY = true;
    process.stdout.columns = 80;
    process.stdin.setRawMode = function(raw) { this.isRaw = raw; };
    process.on("exit", () => { if (process.stdin.isRaw) process.exitCode = 1; });
    let opens = 0;
    cp.execFile = (command, args, options, callback) => {
        console.log("BROWSER " + args.at(-1));
        queueMicrotask(() => callback(opens++ ? new Error("No browser") : null, "", ""));
    };
    syncBuiltinESMExports();
`;
const child = spawn(process.execPath, [
    "--import", `data:text/javascript,${encodeURIComponent(preload)}`, "bin/index.js",
], { cwd, env, stdio: ["pipe", "pipe", "pipe"] });
const exited = once(child, "exit");
let output = "";
let errors = "";
child.stdout.on("data", chunk => { output += chunk; });
child.stderr.on("data", chunk => { errors += chunk; });
const timeout = setTimeout(() => {
    console.error("Interactive check timed out:", output, errors);
    child.kill();
}, 10000);

async function screen(keys = "") {
    output = "";
    if (keys) child.stdin.write(keys);
    while (!output.includes("q quit")) {
        if (child.exitCode !== null) throw new Error(`CLI exited early: ${errors}`);
        await once(child.stdout, "data");
    }
    return output;
}

try {
    await screen();
    assert.match(await screen("\x1b[A"), /❯ 3  Oddity/);
    assert.match(await screen("\x1b[B"), /❯ 1  Fossil/);
    const first = await screen("\r");
    const firstLink = first.match(/https:\/\/github\.com\/[^\s]+/)[0];
    const second = await screen("1");
    const secondLink = second.match(/https:\/\/github\.com\/[^\s]+/)[0];
    assert.notEqual(firstLink, secondLink, "Another should not repeat the current pick");
    assert.ok((await screen("2")).includes(`BROWSER ${secondLink}`));
    assert.match(await screen("2"), /Couldn't open a browser/);
    assert.match(await screen("\x1b"), /Rediscover a forgotten favorite/);
    assert.match(await screen("2"), /https:\/\/github\.com\/(simonw\/sqlite-utils|dathere\/qsv)/);
    await screen("3");
    assert.match(await screen("3"), /https:\/\/github\.com\/(woodrush\/lambda-8cc|mame\/quine-relay)/);
    child.stdin.write("\x03");
    assert.equal((await exited)[0], 0, errors);
    assert.equal(errors, "");
} finally {
    clearTimeout(timeout);
    if (child.exitCode === null) child.kill();
}

console.log("CLI checks passed: categories, navigation, rerolls, browser fallback, and clean exit.");
