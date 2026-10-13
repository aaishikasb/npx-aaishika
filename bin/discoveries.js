// Curated from the linked repositories, checked September 2026.
// ponytail: bundled picks need manual upkeep; add a remote catalog if releases become a bottleneck.
export const categories = [
    {
        id: "fossil",
        name: "Fossil",
        description: "Rediscover a forgotten favorite",
        repos: [
            {
                name: "atom/atom",
                hook: "Remember making your editor feel like home?",
                story: "Atom turned a desktop editor into something you could reshape with web technologies and packages. The original repository is now archived, but its source is a time capsule of the hackable-editor era.",
            },
            {
                name: "adobe/brackets",
                hook: "An editor with one eye on the browser.",
                story: "Brackets put CSS edits inline and sent changes straight into a live browser preview. Adobe ended support in 2021. Its original repository preserves an editor built around the way web designers worked.",
            },
            {
                name: "request/request",
                hook: "A little callback from an earlier Node.js.",
                story: "Request made HTTP calls pleasantly small, handling redirects, forms, and authentication along the way. It was deprecated in February 2020. Browse the examples for a glimpse of JavaScript before async/await became the everyday default.",
            },
        ],
    },
    {
        id: "underdog",
        name: "Underdog",
        description: "Find something that deserves more attention",
        repos: [
            {
                name: "simonw/sqlite-utils",
                hook: "That pile of CSVs could be a database.",
                story: "Pipe CSV or JSON into SQLite and let this tool build the table for you. You can also query files with SQL in memory. Worth a look when a one-off data question is about to turn into an afternoon of spreadsheet work.",
            },
            {
                name: "dathere/qsv",
                hook: "Before you write another CSV-cleaning script…",
                story: "qsv gives tabular data a whole command-line toolkit: deduplicate rows, join files, inspect columns, and compare datasets. Keep it in mind when a data export needs a few transformations before it becomes useful.",
            },
        ],
    },
    {
        id: "oddity",
        name: "Oddity",
        description: "See what someone built just because they could",
        repos: [
            {
                name: "woodrush/lambda-8cc",
                hook: "A C compiler made out of lambdas. All of it.",
                story: "This project expresses an x86 C compiler as one closed term in untyped lambda calculus. Printed out, that term fills more than 18,000 pages. It can actually compile C programs into Linux executables.",
            },
            {
                name: "mame/quine-relay",
                hook: "Around the world in 128 programming languages.",
                story: "A Ruby program prints a Rust program, which prints a Scala program, and the chain keeps going through 128 languages. The final program prints the original Ruby source. A very elaborate way to arrive exactly where you started.",
            },
        ],
    },
];
