<script lang="ts">
	type Segment = { label: string; value: number; color: string };

	type Props = {
		segments: Segment[];
		size?: number;
	};

	let { segments, size = 168 }: Props = $props();

	const R = 40;
	const C = 2 * Math.PI * R;
	const total = $derived(segments.reduce((sum, s) => sum + s.value, 0) || 1);

	const arcs = $derived.by(() => {
		let acc = 0;
		return segments.map((s) => {
			const frac = s.value / total;
			const arc = {
				...s,
				dash: frac * C,
				gap: C - frac * C,
				offset: -acc * C,
				pct: Math.round(frac * 100)
			};
			acc += frac;
			return arc;
		});
	});
</script>

<div class="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-center sm:gap-8">
	<svg viewBox="0 0 100 100" width={size} height={size} class="shrink-0 -rotate-90">
		<circle cx="50" cy="50" r={R} fill="none" stroke="var(--color-ink-100)" stroke-width="14" />
		{#each arcs as a}
			<circle
				cx="50"
				cy="50"
				r={R}
				fill="none"
				stroke={a.color}
				stroke-width="14"
				stroke-dasharray="{a.dash} {a.gap}"
				stroke-dashoffset={a.offset}
			/>
		{/each}
	</svg>
	<ul class="w-full space-y-3 sm:w-auto">
		{#each arcs as a}
			<li class="flex items-center gap-3 text-sm">
				<span class="h-2.5 w-2.5 shrink-0 rounded-full" style="background-color: {a.color}"></span>
				<span class="flex-1 capitalize text-ink-600">{a.label}</span>
				<span class="font-semibold text-ink-900">{a.pct}%</span>
				<span class="w-10 text-right text-xs text-ink-400">{a.value}</span>
			</li>
		{/each}
	</ul>
</div>
