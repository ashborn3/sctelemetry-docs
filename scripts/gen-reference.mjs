#!/usr/bin/env node
// Generates the schema reference pages from the sctelemetry repo's bundled
// snapshots (schema/snapshots/<build>/{meta.json,schema.json}) on each channel
// branch, read with `git show` so no checkout is needed.
//
//   node scripts/gen-reference.mjs [--repo ../sctelemetry] [--ref <git ref prefix>]
//
// --ref lets CI read remote-tracking branches (e.g. --ref origin/).
// Output: src/content/docs/reference/schema/ (deleted and rewritten).

import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(
	process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith('--') ? [...acc, [a.slice(2), all[i + 1]]] : acc), []),
);
const repo = args.repo ?? join(root, '..', 'sctelemetry');
const refPrefix = args.ref ?? '';
// Channel branches of the code repo, in display order. main = LIVE.
const channels = JSON.parse(readFileSync(join(root, 'scripts', 'channels.json'), 'utf8'));
const outDir = join(root, 'src', 'content', 'docs', 'reference', 'schema');
const SNAP = 'schema/snapshots';
const PKG = 'sc.game.telemetry.v1.';

const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 64 << 20 });

// ---- load snapshots from every channel branch ----
const builds = new Map(); // build -> { meta, schema, branches:Set }
const current = {}; // channel -> newest build on its branch
for (const { branch, channel } of channels) {
	let names;
	try {
		names = git('ls-tree', '--name-only', `${refPrefix}${branch}:${SNAP}`).split('\n').filter((n) => /^\d/.test(n));
	} catch {
		console.warn(`skip ${channel}: no branch ${refPrefix}${branch} with ${SNAP}`);
		continue;
	}
	for (const b of names) {
		const meta = JSON.parse(git('show', `${refPrefix}${branch}:${SNAP}/${b}/meta.json`));
		const prev = builds.get(b);
		if (prev) {
			if (prev.meta.schema_hash !== meta.schema_hash) throw new Error(`build ${b}: hash differs between branches`);
			prev.branches.add(branch);
			continue;
		}
		const schema = JSON.parse(git('show', `${refPrefix}${branch}:${SNAP}/${b}/schema.json`));
		builds.set(b, { meta, schema, branches: new Set([branch]) });
	}
	if (names.length) current[channel] = names.sort(cmpBuild).at(-1);
}
if (!builds.size) throw new Error('no snapshots found');
const order = [...builds.keys()].sort(cmpBuild);

function cmpBuild(a, b) {
	const pa = a.split('.').map(Number), pb = b.split('.').map(Number);
	for (let i = 0; i < Math.max(pa.length, pb.length); i++) if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) - (pb[i] ?? 0);
	return 0;
}

// ---- helpers ----
const slugDir = (b) => b.replaceAll('.', '-');
const short = (n) => (n.startsWith(PKG) ? n.slice(PKG.length) : n);
// Matches Starlight's heading ids (github-slugger) for our names.
const anchor = (s) => s.toLowerCase().replace(/[^a-z0-9 _-]/g, '').replace(/ /g, '-');
const channelsOf = (b) => Object.entries(current).filter(([, v]) => v === b).map(([c]) => c);
const label = (b) => {
	const m = builds.get(b).meta;
	const ch = channelsOf(b);
	return `${m.branch ?? b}${ch.length ? ` (${ch.join(', ')})` : ''}`;
};
const fm = (o) => '---\n' + Object.entries(o).map(([k, v]) => (typeof v === 'object' ? `${k}:\n${Object.entries(v).map(([a, c]) => `  ${a}: ${JSON.stringify(c)}`).join('\n')}` : `${k}: ${JSON.stringify(v)}`)).join('\n') + '\n---\n\n';
const header = (b) =>
	`:::note[Generated]\nGenerated from the \`sctelemetry\` snapshot for build \`${b}\` (schema hash \`${builds.get(b).meta.schema_hash.slice(0, 12)}\`). Do not edit by hand.\n:::\n\n`;

function index(schema) {
	const msgs = new Map(), enums = new Map(), services = [];
	for (const f of schema.files) {
		for (const m of f.messages ?? []) msgs.set(m.name, m);
		for (const e of f.enums ?? []) enums.set(e.name, e);
		services.push(...(f.services ?? []));
	}
	return { msgs, enums, services };
}

// Type cell: link messages/enums to their page.
function typeCell(t, idx, fromPage) {
	// index.md is served at <build>/, the others at <build>/<page>/.
	const rel = (page) => (page === fromPage ? '' : fromPage === 'index' ? `${page}/` : `../${page}/`);
	if (idx.msgs.has(t)) return `[\`${short(t)}\`](${rel('messages')}#${anchor(short(t))})`;
	if (idx.enums.has(t)) return `[\`${short(t)}\`](${rel('enums')}#${anchor(short(t))})`;
	return `\`${t}\``;
}
const flags = (f) => [f.repeated && 'repeated', f.map && 'map', f.optional && 'optional', f.oneof && `oneof ${f.oneof}`].filter(Boolean).join(', ');

// ---- write ----
rmSync(outDir, { recursive: true, force: true });
const write = (rel, text) => {
	const p = join(outDir, rel);
	mkdirSync(dirname(p), { recursive: true });
	writeFileSync(p, text);
};

order.forEach((b, i) => {
	const { meta, schema } = builds.get(b);
	const idx = index(schema);
	const d = slugDir(b);
	const ch = channelsOf(b);
	const order0 = 10 + (order.length - i) * 10; // newest first in the sidebar

	// Overview
	let s = fm({ title: label(b), description: `Telemetry schema for Star Citizen build ${b}.`, sidebar: { label: label(b), order: order0 } }) + header(b);
	s += `| | |\n|---|---|\n| Build (exe FileVersion) | \`${b}\` |\n| Game branch | \`${meta.branch ?? 'unknown'}\` |\n`;
	s += `| Current on | ${ch.length ? ch.join(', ') : 'none (older build)'} |\n| Extracted from | ${meta.channel ?? '?'} install, ${meta.extracted ?? '?'} |\n`;
	s += `| Schema hash | \`${meta.schema_hash}\` |\n| Messages / enums | ${idx.msgs.size} / ${idx.enums.size} |\n\n`;
	s += `- [Messages](messages/)\n- [Enums](enums/)\n\n## RPCs\n\n`;
	for (const sv of idx.services) {
		s += `Service \`${sv.name}\`\n\n| RPC | Request | Response | Streaming |\n|---|---|---|---|\n`;
		for (const m of sv.methods) {
			const st = [m.client_streaming && 'client', m.server_streaming && 'server'].filter(Boolean).join(' + ') || 'unary';
			s += `| \`${m.name}\` | ${typeCell(m.input, idx, 'index')} | ${typeCell(m.output, idx, 'index')} | ${st} |\n`;
		}
		s += '\n';
	}
	const resp = idx.msgs.get(PKG + 'TelemetryStreamResponse');
	if (resp) {
		s += `## Stream frame\n\nEach \`TelemetryStream\` message is a \`TelemetryStreamResponse\` with these top-level sections:\n\n| Field | # | Type |\n|---|---|---|\n`;
		for (const f of resp.fields) s += `| \`${f.name}\` | ${f.number} | ${typeCell(f.type, idx, 'index')} |\n`;
		s += '\n';
	}
	write(`${d}/index.md`, s);

	// Messages
	s = fm({ title: `Messages: ${label(b)}`, sidebar: { label: 'Messages', order: order0 + 1 } }) + header(b);
	for (const m of [...idx.msgs.values()].sort((x, y) => short(x.name).localeCompare(short(y.name)))) {
		s += `## ${short(m.name)}\n\n`;
		if (!m.fields.length) {
			s += '_No fields._\n\n';
			continue;
		}
		s += '| Field | # | Type | Label |\n|---|---|---|---|\n';
		for (const f of m.fields) s += `| \`${f.name}\` | ${f.number} | ${typeCell(f.type, idx, 'messages')} | ${flags(f)} |\n`;
		s += '\n';
	}
	write(`${d}/messages.md`, s);

	// Enums
	s = fm({ title: `Enums: ${label(b)}`, sidebar: { label: 'Enums', order: order0 + 2 } }) + header(b);
	for (const e of [...idx.enums.values()].sort((x, y) => short(x.name).localeCompare(short(y.name)))) {
		s += `## ${short(e.name)}\n\n| Value | Number |\n|---|---|\n`;
		for (const [k, v] of Object.entries(e.values).sort((x, y) => x[1] - y[1])) s += `| \`${k}\` | ${v} |\n`;
		s += '\n';
	}
	write(`${d}/enums.md`, s);
});

// ---- diffs between consecutive builds ----
function diff(a, b) {
	const A = index(builds.get(a).schema), B = index(builds.get(b).schema);
	const out = [];
	const keys = (m) => new Set(m.keys());
	const added = (x, y) => [...y].filter((k) => !x.has(k)).sort();
	const both = (x, y) => [...x].filter((k) => y.has(k)).sort();

	const rpcs = (I) => new Map(I.services.flatMap((s) => s.methods.map((m) => [m.name, m])));
	const ra = rpcs(A), rb = rpcs(B);
	const rAdd = added(keys(ra), keys(rb)), rDel = added(keys(rb), keys(ra));
	if (rAdd.length || rDel.length) {
		out.push('## RPCs\n');
		rAdd.forEach((r) => out.push(`- **Added** \`${r}\``));
		rDel.forEach((r) => out.push(`- **Removed** \`${r}\``));
		out.push('');
	}
	const mAdd = added(keys(A.msgs), keys(B.msgs)), mDel = added(keys(B.msgs), keys(A.msgs));
	if (mAdd.length || mDel.length) {
		out.push('## Messages\n');
		mAdd.forEach((m) => out.push(`- **Added** [\`${short(m)}\`](../${slugDir(b)}/messages/#${anchor(short(m))})`));
		mDel.forEach((m) => out.push(`- **Removed** \`${short(m)}\``));
		out.push('');
	}
	const fieldLines = [];
	for (const m of both(keys(A.msgs), keys(B.msgs))) {
		const fa = new Map(A.msgs.get(m).fields.map((f) => [f.name, f]));
		const fb = new Map(B.msgs.get(m).fields.map((f) => [f.name, f]));
		const lines = [];
		for (const n of added(keys(fa), keys(fb))) lines.push(`  - **Added** \`${n}\` (#${fb.get(n).number}, \`${short(fb.get(n).type)}\`${flags(fb.get(n)) ? ', ' + flags(fb.get(n)) : ''})`);
		for (const n of added(keys(fb), keys(fa))) lines.push(`  - **Removed** \`${n}\` (#${fa.get(n).number})`);
		for (const n of both(keys(fa), keys(fb))) {
			const x = fa.get(n), y = fb.get(n);
			const ch = [];
			if (x.number !== y.number) ch.push(`number ${x.number} → ${y.number}`);
			if (x.type !== y.type) ch.push(`type \`${short(x.type)}\` → \`${short(y.type)}\``);
			if (flags(x) !== flags(y)) ch.push(`label "${flags(x) || 'none'}" → "${flags(y) || 'none'}"`);
			if (ch.length) lines.push(`  - **Changed** \`${n}\`: ${ch.join('; ')}`);
		}
		if (lines.length) fieldLines.push(`- \`${short(m)}\``, ...lines);
	}
	if (fieldLines.length) out.push('## Fields\n', ...fieldLines, '');
	const enumLines = [];
	for (const e of added(keys(A.enums), keys(B.enums))) enumLines.push(`- **Added** enum \`${short(e)}\``);
	for (const e of added(keys(B.enums), keys(A.enums))) enumLines.push(`- **Removed** enum \`${short(e)}\``);
	for (const e of both(keys(A.enums), keys(B.enums))) {
		const va = A.enums.get(e).values, vb = B.enums.get(e).values;
		const add = Object.keys(vb).filter((k) => !(k in va)), del = Object.keys(va).filter((k) => !(k in vb));
		const chg = Object.keys(va).filter((k) => k in vb && va[k] !== vb[k]);
		if (add.length || del.length || chg.length)
			enumLines.push(`- \`${short(e)}\`: ${[add.length && `added ${add.map((k) => `\`${k}\``).join(', ')}`, del.length && `removed ${del.map((k) => `\`${k}\``).join(', ')}`, chg.length && `renumbered ${chg.map((k) => `\`${k}\``).join(', ')}`].filter(Boolean).join('; ')}`);
	}
	if (enumLines.length) out.push('## Enums\n', ...enumLines, '');
	return out.length ? out.join('\n') : 'No schema changes.\n';
}

for (let i = 1; i < order.length; i++) {
	const a = order[i - 1], b = order[i];
	const t = `Changes: ${builds.get(a).meta.branch ?? a} → ${builds.get(b).meta.branch ?? b}`;
	let s = fm({ title: t, sidebar: { label: t.replace('Changes: ', 'Δ '), order: 5 } });
	s += `:::note[Generated]\nSchema differences from build \`${a}\` to \`${b}\`. Fields only; whether the game actually fills a field is not visible in the schema.\n:::\n\n`;
	s += diff(a, b);
	write(`changes-${slugDir(a)}-to-${slugDir(b)}.md`, s);
}

// ---- index ----
let s = fm({ title: 'Schema reference', description: 'Generated reference for the sc.game.telemetry.v1 schema, per game build.', sidebar: { label: 'Overview', order: 1 } });
s += 'Generated from the schema snapshots bundled in `sctelemetry` (see [How the schema is obtained](../../guides/schema/)). One section per game build.\n\n';
s += '| Build | Game branch | Current on | Messages | RPCs |\n|---|---|---|---|---|\n';
for (const b of [...order].reverse()) {
	const I = index(builds.get(b).schema);
	s += `| [\`${b}\`](${slugDir(b)}/) | \`${builds.get(b).meta.branch ?? '?'}\` | ${channelsOf(b).join(', ') || '-'} | ${I.msgs.size} | ${I.services.flatMap((x) => x.methods.map((m) => `\`${m.name}\``)).join(', ')} |\n`;
}
if (order.length > 1) {
	s += '\n## Changes between builds\n\n';
	for (let i = order.length - 1; i > 0; i--) s += `- [${order[i - 1]} → ${order[i]}](changes-${slugDir(order[i - 1])}-to-${slugDir(order[i])}/)\n`;
}
write('index.md', s);
// Sidebar with readable labels (directory slugs like 5-0-202-46035 are not).
// Uses Starlight `slug` items so the site `base` path is applied.
const base = 'reference/schema';
const sidebar = [
	{ label: 'Overview', slug: base },
	...[...order].reverse().map((b) => ({
		label: `${channelsOf(b).join(' / ') || 'Older'} · ${b}`,
		collapsed: channelsOf(b).length === 0,
		items: [
			{ label: `Overview (${builds.get(b).meta.branch ?? b})`, slug: `${base}/${slugDir(b)}` },
			{ label: 'Messages', slug: `${base}/${slugDir(b)}/messages` },
			{ label: 'Enums', slug: `${base}/${slugDir(b)}/enums` },
		],
	})),
	...(order.length > 1
		? [{
				label: 'Changes between builds',
				items: order.slice(1).map((b, i) => ({
					label: `${builds.get(order[i]).meta.branch ?? order[i]} → ${builds.get(b).meta.branch ?? b}`,
					slug: `${base}/changes-${slugDir(order[i])}-to-${slugDir(b)}`,
				})).reverse(),
			}]
		: []),
];
mkdirSync(join(root, 'src', 'generated'), { recursive: true });
writeFileSync(join(root, 'src', 'generated', 'reference-sidebar.json'), JSON.stringify(sidebar, null, 2) + '\n');
console.log(`wrote ${order.length} builds (${order.join(', ')}) to ${outDir}`);
