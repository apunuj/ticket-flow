#!/usr/bin/env node
import { runInit } from '../src/cli/init.js';
import { runBuild } from '../src/cli/build.js';
import { check } from '../src/cli/check.js';
import { doctor } from '../src/cli/doctor.js';
import { upgrade } from '../src/cli/upgrade.js';
import { add, remove } from '../src/cli/tools.js';

const HELP = `ticket-flow — portable ticket-driven workflow skills for Claude Code, Codex, Copilot, Cursor, and opencode

Usage:
  ticket-flow feature <command> --input -       Stateless record helpers: hash, pack-record, unpack-record, validate
  ticket-flow init [--force] [--defaults] [--all]  Set up ticket-flow.config.yaml (interactive; --defaults to skip prompts, --all to generate for every agent)
  ticket-flow build [--config <p>] [--out <dir>]   Generate the skills for your configured tools
  ticket-flow add <tool>...               Generate for another agent too (e.g. 'add codex') — updates the config and builds
  ticket-flow remove <tool>...            Stop generating for an agent and delete its files
  ticket-flow upgrade [--force]           Regenerate after a new ticket-flow version: migrate config, prune stale files (--force to overwrite uncommitted hand edits)
  ticket-flow doctor [--config <p>] [--out <dir>]  Preflight checklist: config, git, gh, generated files, MCP
  ticket-flow check [--config <p>]        Validate config + report backend/tool requirements

Agents: claude, codex, copilot, cursor, opencode. Switching agents mid-project is
'ticket-flow add <agent>'; set 'tools: all' in the config to generate for every agent always.

Lifecycle the generated skills drive:
  next-ticket → describe-ticket → review-plan → execute-ticket → review-ticket → merge-ticket
  (optional after merge, on request only — retrospect-ticket)
  (PR findings / failing CI: plan-fix → review-plan → execute-fix → review-ticket)
  (orchestrate-ticket runs the whole lifecycle across one or more tickets with sub-agents)
`;

function parseFlags(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--force') flags.force = true;
    else if (a === '--defaults' || a === '--yes' || a === '-y') flags.defaults = true;
    else if (a === '--all') flags.all = true;
    else if (a === '--config') flags.configPath = argv[++i];
    else if (a === '--out') flags.out = argv[++i];
    else if (a === '-h' || a === '--help') flags.help = true;
    else if (!a.startsWith('-')) (flags.tools = flags.tools || []).push(a);
  }
  return flags;
}

const [cmd, ...rest] = process.argv.slice(2);
const flags = parseFlags(rest);

async function main() {
  if (cmd === 'feature') {
    const { runFeature } = await import('../src/cli/feature.js');
    process.exitCode = await runFeature(rest);
    return;
  }
  if (flags.help || !cmd || cmd === 'help' || cmd === '--help' || cmd === '-h') {
    console.log(HELP);
  } else if (cmd === 'init') {
    await runInit(flags);
  } else if (cmd === 'build') {
    runBuild(flags);
  } else if (cmd === 'add') {
    add(flags);
  } else if (cmd === 'remove') {
    remove(flags);
  } else if (cmd === 'upgrade') {
    upgrade(flags);
  } else if (cmd === 'check') {
    check(flags);
  } else if (cmd === 'doctor') {
    doctor(flags);
  } else {
    console.error(`Unknown command: ${cmd}\n`);
    console.log(HELP);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
