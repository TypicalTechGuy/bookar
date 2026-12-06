<script lang="ts">
	import { money } from '#lib/data';

	type Props = {
		data: { month: string; value: number }[];
	};

	let { data }: Props = $props();
	const max = $derived(Math.max(...data.map((d) => d.value)));
</script>

<div class="flex h-56 items-stretch gap-1.5 sm:gap-2">
	{#each data as d}
		<div class="group flex h-full min-w-0 flex-1 flex-col items-center gap-2">
			<div class="relative flex w-full flex-1 items-end">
				<div
					class="w-full rounded-t-sm bg-brand-500 transition-colors duration-200 group-hover:bg-brand-700"
					style="height: {(d.value / max) * 100}%"
				></div>
				<span
					class="pointer-events-none absolute -top-1 left-1/2 hidden -translate-x-1/2 -translate-y-full rounded-md bg-ink-900 px-2 py-1 text-[10px] font-medium whitespace-nowrap text-white group-hover:block"
				>
					{money(d.value)}
				</span>
			</div>
			<span class="text-[10px] font-medium text-ink-400">{d.month}</span>
		</div>
	{/each}
</div>
