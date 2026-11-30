# sctelemetry-docs

Docs site for [sctelemetry](https://github.com/ashborn3/sctelemetry): guides and a
generated schema reference for Star Citizen's local game telemetry API.
Built with Astro Starlight. Unofficial; not affiliated with Cloud Imperium Games.

## Layout

- `src/content/docs/guides/`: hand-written (enable, connecting, schema, data notes)
- `src/content/docs/reference/schema/`: **generated**, do not edit
- `scripts/gen-reference.mjs`: builds the reference from the sctelemetry snapshots
- `scripts/channels.json`: which sctelemetry branch is which channel

## One site, all channels

The code repo keeps one branch per channel (`main` = LIVE, `ptu` = PTU, ...).
This repo has a single `main`: the generator reads the snapshots from every channel
branch with `git show`, so LIVE and PTU appear side by side with a diff page.
To add a channel (EPTU, HOTFIX, ...), add its branch to `scripts/channels.json`.

## Commands

    npm install
    npm run gen      # needs ../sctelemetry with its channel branches (or --repo PATH)
    npm run dev
    npm run build

After a new snapshot lands in sctelemetry, run `npm run gen` and commit the result.

## Design

The whole look is generated from `design/seed.txt`, a 256-character random string:
`scripts/gen-design.mjs` derives the palette (OKLCH, contrast-checked), fonts
(self-hosted via Fontsource), corner shape, motion timings, starfield and nebulae,
each area from its own `sha256(seed:area)` PRNG. It writes `src/styles/theme.css`,
`src/styles/fonts.css` and `src/design/tokens.json` (generated, do not edit).
Hand-written styles in `src/styles/custom.css` only use those variables.

    npm run design   # after changing the seed; install any newly picked @fontsource packages

The landing page cockpit (`src/components/HudDemo.astro`) plays simulated frames
shaped like LIVE 4.10 `TelemetryStreamResponse`; it is not game data. All motion
respects `prefers-reduced-motion`.
