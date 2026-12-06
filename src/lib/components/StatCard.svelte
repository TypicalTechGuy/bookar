<script lang="ts">
	import TrendingDown from '@lucide/svelte/icons/trending-down';
	import TrendingUp from '@lucide/svelte/icons/trending-up';
	import type { Component } from 'svelte';

	type Props = {
		label: string;
		value: string;
		delta: number;
		hint?: string;
		icon?: Component;
	};

	let { label, value, delta, hint, icon }: Props = $props();
	const up = $derived(delta >= 0);
</script>

<div class="rounded-lg border border-ink-200 bg-white p-5">
	<div class="flex items-center justify-between gap-3">
		<p class="text-sm font-medium text-ink-500">{label}</p>
		{#if icon}
			{@const Icon = icon}
			<span class="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-brand-50 text-brand-600">
				<Icon size={18} />
			</span>
		{/if}
	</div>
	<p class="mt-3 text-2xl font-bold tracking-tight text-ink-900">{value}</p>
	<div class="mt-2 flex items-center gap-2 text-xs">
		<span
			class="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-semibold {up
				? 'bg-emerald-50 text-emerald-600'
				: 'bg-rose-50 text-rose-600'}"
		>
			{#if up}<TrendingUp size={13} />{:else}<TrendingDown size={13} />{/if}
			{Math.abs(delta)}%
		</span>
		{#if hint}<span class="text-ink-400">{hint}</span>{/if}
	</div>
</div>
