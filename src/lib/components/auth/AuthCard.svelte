<script lang="ts">
	import type { Snippet } from 'svelte';
	import Car from '@lucide/svelte/icons/car';
	import Check from '@lucide/svelte/icons/check';

	type Props = {
		title: string;
		subtitle?: string;
		children: Snippet;
	};

	let { title, subtitle, children }: Props = $props();

	const perks = [
		'Real-time availability across 20 cities',
		'Free cancellation up to 24 hours before pickup',
		'Full insurance included, no hidden fees'
	];

	const year = new Date().getFullYear();
</script>

<div class="min-h-screen bg-ink-50">
	<header class="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
		<a href="/" class="flex items-center gap-2.5">
			<span class="grid h-9 w-9 place-items-center rounded-md bg-brand-600 text-white">
				<Car size={20} />
			</span>
			<span class="text-lg font-extrabold tracking-tight text-ink-900">Bookar</span>
		</a>
	</header>

	<main class="mx-auto flex max-w-7xl items-center justify-center px-4 pb-16 sm:px-6 lg:px-8">
		<div
			class="grid w-full max-w-4xl overflow-hidden rounded-lg border border-ink-200 bg-white shadow-lg md:grid-cols-2"
		>
			<aside class="hidden flex-col justify-between bg-brand-900 p-10 text-white md:flex">
				<div>
					<p class="text-sm font-semibold text-accent-400">Member benefits</p>
					<h2 class="mt-2 text-2xl font-bold tracking-tight">Book faster, drive sooner</h2>
					<ul class="mt-6 space-y-3 text-sm text-brand-100">
						{#each perks as p}
							<li class="flex items-start gap-2">
								<Check size={16} class="mt-0.5 shrink-0 text-accent-400" />
								<span>{p}</span>
							</li>
						{/each}
					</ul>
				</div>
				<p class="text-xs text-brand-200">© {year} Bookar. All rights reserved.</p>
			</aside>

			<section class="p-8 sm:p-10">
				<h1 class="text-2xl font-bold tracking-tight text-ink-900">{title}</h1>
				{#if subtitle}<p class="mt-1.5 text-sm text-ink-500">{subtitle}</p>{/if}
				<div class="mt-6">
					{@render children()}
				</div>
			</section>
		</div>
	</main>
</div>
