# Schema Drift CLI

Detect observed structural changes between two newline-delimited JSON snapshots, for example before and after an ETL deployment. No packages, network calls, or credentials are needed.

Requires Node.js 18+. Run:

    node schema-drift.mjs before.jsonl after.jsonl
    node --test schema-drift.test.mjs

The CLI emits stable JSON on stdout. Exit status 0 means no drift, 1 means drift, 2 means invalid arguments or input. It reports added/removed observed paths and differences in observed type sets. Array elements use a wildcard; literal asterisks in object keys are escaped as ~2. An empty path names the root. Blank lines are ignored. Input is read into memory; observed shape does not guarantee which fields are required.
