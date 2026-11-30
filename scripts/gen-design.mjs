#!/usr/bin/env node
// Derives the whole visual design from design/seed.txt (256 random chars).
//
//   node scripts/gen-design.mjs            # writes the files below
//   node scripts/gen-design.mjs --print    # only print the derived choices
//
// Each design area gets its own PRNG, seeded with sha256(seed + ":" + area), so
// changing how one area is derived never shifts another. Outputs (generated, do
// not edit): src/styles/theme.css, src/styles/fonts.css, src/design/tokens.json.
// Semantic status colours (warning/danger) are fixed hues on purpose: their
// meaning must not depend on chance. Text contrast is enforced (WCAG AA+).

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const seed = readFileSync(join(root, 'design', 'seed.txt'), 'utf8').trim();
if (seed.length !== 256) throw new Error(`design/seed.txt must be 256 chars, got ${seed.length}`);

// ---- PRNG: sfc32 seeded from sha256(seed:area) ----
function rngFor(area) {
	const h = createHash('sha256').update(`${seed}:${area}`).digest();
	let a = h.readUInt32LE(0), b = h.readUInt32LE(4), c = h.readUInt32LE(8), d = h.readUInt32LE(12);
	const next = () => {
		a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
		const t = (a + b) | 0;
		a = b ^ (b >>> 9);
		b = (c + (c << 3)) | 0;
		c = (c << 21) | (c >>> 11);
		d = (d + 1) | 0;
		const r = (t + d) | 0;
		c = (c + r) | 0;
		return (r >>> 0) / 4294967296;
	};
	for (let i = 0; i < 12; i++) next();
	const r = () => next();
	r.range = (lo, hi) => lo + (hi - lo) * next();
	r.int = (lo, hi) => Math.floor(r.range(lo, hi + 1));
	r.pick = (arr) => arr[Math.floor(next() * arr.length)];
	return r;
}

// ---- colour: OKLCH -> sRGB, contrast ----
function oklchToRgb(L, C, H) {
	const h = (H * Math.PI) / 180;
	const a = C * Math.cos(h), b = C * Math.sin(h);
	const l_ = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m_ = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s_ = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
	const lin = [
		4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
		-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
		-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
	].map((v) => Math.min(1, Math.max(0, v)));
	return lin;
}
const lum = (lin) => 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
const contrast = (x, y) => {
	const [a, b] = [lum(oklchToRgb(...x)), lum(oklchToRgb(...y))].sort((p, q) => q - p);
	return (a + 0.05) / (b + 0.05);
};
const toHex = (c) =>
	'#' + oklchToRgb(...c).map((v) => {
		const s = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
		return Math.round(Math.min(1, Math.max(0, s)) * 255).toString(16).padStart(2, '0');
	}).join('');
const css = ([L, C, H]) => `oklch(${(L * 100).toFixed(1)}% ${C.toFixed(3)} ${H.toFixed(1)})`;
// Move lightness toward `dir` until contrast with bg reaches min.
function ensure(c, bg, min, dir) {
	let [L, C, H] = c;
	while (contrast([L, C, H], bg) < min && L > 0 && L < 1) L += dir * 0.005;
	return [L, C, H];
}

// ---- palette ----
const pr = rngFor('palette');
const hue1 = pr.range(0, 360);
const harmonies = { analogous: 35, triadic: 120, 'split-complementary': 150, complementary: 180 };
const harmony = pr.pick(Object.keys(harmonies));
const sign = pr() < 0.5 ? -1 : 1;
const hue2 = (hue1 + sign * harmonies[harmony] + 360) % 360;
const hue3 = (hue1 - sign * harmonies[harmony] * 0.5 + 360) % 360;
const voidHue = (hue1 + pr.range(-25, 25) + 360) % 360;
const chroma = pr.range(0.12, 0.19); // accent saturation
const voidL = pr.range(0.12, 0.16); // how deep the space background is
const voidC = pr.range(0.015, 0.04);

const dark = {};
dark.black = [voidL, voidC, voidHue];
dark.gray6 = [voidL + 0.06, voidC, voidHue];
dark.gray5 = [voidL + 0.16, voidC * 0.9, voidHue];
dark.gray4 = [0.52, voidC * 0.7, voidHue];
dark.gray3 = ensure([0.68, voidC * 0.6, voidHue], dark.black, 4.5, +1);
dark.gray2 = ensure([0.84, voidC * 0.4, voidHue], dark.black, 9, +1);
dark.gray1 = [0.93, voidC * 0.25, voidHue];
dark.white = [0.985, 0.006, voidHue];
dark.accentLow = [voidL + 0.12, chroma * 0.45, hue1];
dark.accent = ensure([0.74, chroma, hue1], dark.black, 7, +1);
dark.accentHigh = ensure([0.9, chroma * 0.45, hue1], dark.accentLow, 7, +1);
dark.accent2 = ensure([0.76, chroma, hue2], dark.black, 7, +1);
dark.accent3 = ensure([0.72, chroma * 0.9, hue3], dark.black, 5, +1);

const light = {};
light.white = [0.16, voidC, voidHue]; // Starlight: "white" is the strongest text colour
light.gray1 = [0.24, voidC * 0.8, voidHue];
light.gray2 = ensure([0.34, voidC * 0.6, voidHue], [0.985, 0.006, voidHue], 9, -1);
light.gray3 = ensure([0.5, voidC * 0.5, voidHue], [0.985, 0.006, voidHue], 4.5, -1);
light.gray4 = [0.68, voidC * 0.4, voidHue];
light.gray5 = [0.86, voidC * 0.3, voidHue];
light.gray6 = [0.94, voidC * 0.2, voidHue];
light.gray7 = [0.97, voidC * 0.15, voidHue];
light.black = [0.985, 0.006, voidHue];
light.accentLow = [0.9, chroma * 0.35, hue1];
light.accent = ensure([0.52, chroma, hue1], light.black, 5, -1);
light.accentHigh = ensure([0.36, chroma * 0.8, hue1], light.accentLow, 7, -1);
light.accent2 = ensure([0.5, chroma, hue2], light.black, 4.5, -1);
light.accent3 = ensure([0.5, chroma * 0.9, hue3], light.black, 4.5, -1);

// ---- fonts (all self-hosted via Fontsource) ----
const fr = rngFor('fonts');
const display = [
	{ pkg: 'orbitron', family: 'Orbitron', weights: [500, 700, 900] },
	{ pkg: 'audiowide', family: 'Audiowide', weights: [400] },
	{ pkg: 'michroma', family: 'Michroma', weights: [400] },
	{ pkg: 'exo-2', family: 'Exo 2', weights: [500, 700, 800] },
	{ pkg: 'oxanium', family: 'Oxanium', weights: [500, 700, 800] },
	{ pkg: 'chakra-petch', family: 'Chakra Petch', weights: [500, 700] },
	{ pkg: 'rajdhani', family: 'Rajdhani', weights: [500, 700] },
	{ pkg: 'saira', family: 'Saira', weights: [500, 700, 800] },
	{ pkg: 'electrolize', family: 'Electrolize', weights: [400] },
];
const body = [
	{ pkg: 'inter', family: 'Inter', weights: [400, 500, 600, 700] },
	{ pkg: 'ibm-plex-sans', family: 'IBM Plex Sans', weights: [400, 500, 600, 700] },
	{ pkg: 'manrope', family: 'Manrope', weights: [400, 500, 600, 700] },
	{ pkg: 'space-grotesk', family: 'Space Grotesk', weights: [400, 500, 600, 700] },
	{ pkg: 'dm-sans', family: 'DM Sans', weights: [400, 500, 600, 700] },
	{ pkg: 'sora', family: 'Sora', weights: [400, 500, 600, 700] },
];
const mono = [
	{ pkg: 'jetbrains-mono', family: 'JetBrains Mono', weights: [400, 600] },
	{ pkg: 'space-mono', family: 'Space Mono', weights: [400, 700] },
	{ pkg: 'ibm-plex-mono', family: 'IBM Plex Mono', weights: [400, 600] },
	{ pkg: 'fira-code', family: 'Fira Code', weights: [400, 600] },
	{ pkg: 'share-tech-mono', family: 'Share Tech Mono', weights: [400] },
];
const fDisplay = fr.pick(display);
const fBody = fr.pick(body.filter((f) => f.family !== fDisplay.family));
const fMono = fr.pick(mono);
const headingUpper = fr() < 0.55;
const headingTracking = fr.range(0.01, headingUpper ? 0.14 : 0.05);
const headingWeight = fDisplay.weights.at(-1 - fr.int(0, Math.min(1, fDisplay.weights.length - 1)));

// ---- shape ----
const sr = rngFor('shape');
const radius = sr.pick([0, 2, 4, 6, 10, 14]);
const corner = sr.range(8, 18); // HUD bracket length, px
const borderGlow = sr.range(0.25, 0.6);

// ---- motion ----
const mr = rngFor('motion');
const dur = Math.round(mr.range(380, 900));
const ease = mr.pick([
	'cubic-bezier(0.16, 1, 0.3, 1)',
	'cubic-bezier(0.22, 1, 0.36, 1)',
	'cubic-bezier(0.65, 0, 0.35, 1)',
	'cubic-bezier(0.34, 1.56, 0.64, 1)',
]);
const stagger = Math.round(mr.range(50, 140));
const twinkle = [mr.range(3, 6), mr.range(5, 9), mr.range(7, 13)].map((v) => v.toFixed(1));
const drift = Math.round(mr.range(90, 240)); // seconds per starfield drift cycle
const driftAngle = Math.round(mr.range(0, 360));
const shootEvery = mr.range(9, 22).toFixed(1);
const nebulaBreath = Math.round(mr.range(18, 40));

// ---- starfield ----
const tr = rngFor('stars');
const starTint = (r) => {
	const t = r();
	if (t < 0.65) return 'rgba(255,255,255,ALPHA)';
	const c = toHex([0.88, chroma * 0.6, t < 0.85 ? hue1 : hue2]);
	return c + 'ALPHAHEX';
};
function layer(count, maxAlpha, minAlpha) {
	const out = [];
	for (let i = 0; i < count; i++) {
		const x = tr.range(0, 100).toFixed(2), y = tr.range(0, 100).toFixed(2);
		const a = tr.range(minAlpha, maxAlpha);
		const t = starTint(tr).replace('ALPHAHEX', Math.round(a * 255).toString(16).padStart(2, '0')).replace('ALPHA', a.toFixed(2));
		out.push(`${x}vw ${y}vh ${t}`);
	}
	return out.join(', ');
}
const starCounts = [tr.int(140, 230), tr.int(45, 90), tr.int(10, 24)];
const stars = [layer(starCounts[0], 0.75, 0.25), layer(starCounts[1], 0.9, 0.45), layer(starCounts[2], 1, 0.7)];

// ---- nebula ----
const nr = rngFor('nebula');
const nebulaHues = [hue1, hue2, hue3];
const nebulae = Array.from({ length: nr.int(2, 4) }, (_, i) => ({
	x: nr.range(0, 100).toFixed(1),
	y: nr.range(0, 100).toFixed(1),
	w: nr.range(35, 75).toFixed(0),
	h: nr.range(25, 60).toFixed(0),
	color: [0.55, chroma * 1.1, nebulaHues[i % 3]],
	alpha: nr.range(0.1, 0.22),
}));
const grid = nr() < 0.5; // faint HUD grid overlay on the landing page

// ---- write ----
const choices = {
	seed,
	palette: { hue1: +hue1.toFixed(1), hue2: +hue2.toFixed(1), hue3: +hue3.toFixed(1), harmony, chroma: +chroma.toFixed(3) },
	fonts: { display: fDisplay.family, body: fBody.family, mono: fMono.family, headingUpper, headingWeight },
	shape: { radius, corner: +corner.toFixed(1) },
	motion: { durationMs: dur, ease, staggerMs: stagger, driftSeconds: drift, shootingStarEvery: +shootEvery },
	stars: { counts: starCounts, nebulae: nebulae.length, grid },
	contrast: {
		darkText: +contrast(dark.gray2, dark.black).toFixed(2),
		darkAccent: +contrast(dark.accent, dark.black).toFixed(2),
		lightText: +contrast(light.gray2, light.black).toFixed(2),
		lightAccent: +contrast(light.accent, light.black).toFixed(2),
	},
	hex: Object.fromEntries(['accent', 'accent2', 'accent3', 'black'].map((k) => [k, toHex(dark[k])])),
};
if (process.argv.includes('--print')) {
	console.log(JSON.stringify(choices, null, 2));
	process.exit(0);
}

const vars = (p, extra = '') =>
	[
		`--sl-color-white: ${css(p.white)};`,
		...[1, 2, 3, 4, 5, 6].map((n) => `--sl-color-gray-${n}: ${css(p['gray' + n])};`),
		p.gray7 ? `--sl-color-gray-7: ${css(p.gray7)};` : '',
		`--sl-color-black: ${css(p.black)};`,
		`--sl-color-accent-low: ${css(p.accentLow)};`,
		`--sl-color-accent: ${css(p.accent)};`,
		`--sl-color-accent-high: ${css(p.accentHigh)};`,
		`--sc-accent-2: ${css(p.accent2)};`,
		`--sc-accent-3: ${css(p.accent3)};`,
		extra,
	].filter(Boolean).map((l) => '\t' + l).join('\n');

const font = (f) => `'${f.family}'`;
let theme = `/* GENERATED by scripts/gen-design.mjs from design/seed.txt. Do not edit. */
/* palette: ${harmony}, hues ${hue1.toFixed(0)}/${hue2.toFixed(0)}/${hue3.toFixed(0)}; fonts: ${fDisplay.family} / ${fBody.family} / ${fMono.family} */

:root {
${vars(dark, `--sc-void: ${css(dark.black)};\n\t--sc-nebula-alpha: 1;`)}
	--sc-hue-1: ${hue1.toFixed(1)};
	--sc-hue-2: ${hue2.toFixed(1)};
	--sc-hue-3: ${hue3.toFixed(1)};
	--sc-chroma: ${chroma.toFixed(3)};
	--sc-warn: oklch(80% 0.15 75);
	--sc-danger: oklch(68% 0.2 25);
	--sl-font: ${font(fBody)}, system-ui, sans-serif;
	--sl-font-mono: ${font(fMono)}, ui-monospace, monospace;
	--sc-font-display: ${font(fDisplay)}, ${font(fBody)}, sans-serif;
	--sc-heading-transform: ${headingUpper ? 'uppercase' : 'none'};
	--sc-heading-tracking: ${headingTracking.toFixed(3)}em;
	--sc-heading-weight: ${headingWeight};
	--sc-radius: ${radius}px;
	--sc-corner: ${corner.toFixed(1)}px;
	--sc-glow: ${borderGlow.toFixed(2)};
	--sc-dur: ${dur}ms;
	--sc-ease: ${ease};
	--sc-stagger: ${stagger}ms;
	--sc-twinkle-1: ${twinkle[0]}s;
	--sc-twinkle-2: ${twinkle[1]}s;
	--sc-twinkle-3: ${twinkle[2]}s;
	--sc-drift: ${drift}s;
	--sc-drift-angle: ${driftAngle}deg;
	--sc-shoot-every: ${shootEvery}s;
	--sc-nebula-breath: ${nebulaBreath}s;
	--sc-grid: ${grid ? 1 : 0};
}

:root[data-theme='light'] {
${vars(light, `--sc-void: ${css(light.black)};\n\t--sc-nebula-alpha: 0.35;`)}
}

.sc-stars-1 { box-shadow: ${stars[0]}; }
.sc-stars-2 { box-shadow: ${stars[1]}; }
.sc-stars-3 { box-shadow: ${stars[2]}; }
.sc-nebula {
	background:
${nebulae.map((n) => `\t\tradial-gradient(${n.w}vw ${n.h}vh at ${n.x}% ${n.y}%, ${css(n.color).replace(')', ` / ${n.alpha.toFixed(2)})`)}, transparent 70%)`).join(',\n')};
}
`;

const fontsCss =
	`/* GENERATED by scripts/gen-design.mjs. Self-hosted (Fontsource); no font CDN. */\n` +
	[
		...[headingWeight].map((w) => [fDisplay.pkg, w]),
		...fBody.weights.map((w) => [fBody.pkg, w]),
		...fMono.weights.map((w) => [fMono.pkg, w]),
	]
		.map(([pkg, w]) => `@import '@fontsource/${pkg}/${w}.css';`)
		.join('\n') +
	'\n';

mkdirSync(join(root, 'src', 'styles'), { recursive: true });
mkdirSync(join(root, 'src', 'design'), { recursive: true });
writeFileSync(join(root, 'src', 'styles', 'theme.css'), theme);
writeFileSync(join(root, 'src', 'styles', 'fonts.css'), fontsCss);
writeFileSync(join(root, 'src', 'design', 'tokens.json'), JSON.stringify(choices, null, 2) + '\n');
console.log(JSON.stringify({ ...choices, seed: seed.slice(0, 12) + '…' }, null, 2));
console.log('\nfont packages:', [...new Set([fDisplay, fBody, fMono].map((f) => '@fontsource/' + f.pkg))].join(' '));
