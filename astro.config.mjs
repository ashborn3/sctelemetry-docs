// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	integrations: [
		starlight({
			title: 'sctelemetry',
			description: "Unofficial reference for Star Citizen's local game telemetry API.",
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/ashborn3/sctelemetry' }],
			sidebar: [
				{ label: 'Guides', items: [{ autogenerate: { directory: 'guides' } }] },
				{ label: 'Schema reference', items: [{ autogenerate: { directory: 'reference/schema' } }] },
			],
		}),
	],
});
