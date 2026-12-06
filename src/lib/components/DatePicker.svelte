<script lang="ts">
	import Calendar from '@lucide/svelte/icons/calendar';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';

	type Range = { start: string; end: string };
	type Props = {
		name: string;
		value?: string;
		booked?: Range[];
		min?: string;
	};

	let { name, value = $bindable(''), booked = [], min = '' }: Props = $props();

	let open = $state(false);
	let rootEl: HTMLDivElement;

	function parseISO(s: string) {
		const [y, m, d] = s.split('-').map(Number);
		return new Date(y, m - 1, d);
	}
	function toISO(d: Date) {
		const m = String(d.getMonth() + 1).padStart(2, '0');
		const day = String(d.getDate()).padStart(2, '0');
		return `${d.getFullYear()}-${m}-${day}`;
	}

	let viewYear = $state(new Date().getFullYear());
	let viewMonth = $state(new Date().getMonth());

	function setView(iso: string) {
		const d = iso ? parseISO(iso) : new Date();
		viewYear = d.getFullYear();
		viewMonth = d.getMonth();
	}
	function shift(delta: number) {
		let m = viewMonth + delta;
		let y = viewYear;
		if (m < 0) {
			m = 11;
			y--;
		} else if (m > 11) {
			m = 0;
			y++;
		}
		viewMonth = m;
		viewYear = y;
	}

	const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
	const monthLabel = $derived(
		new Date(viewYear, viewMonth, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
	);
	const days = $derived.by(() => {
		const startDow = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;
		const total = new Date(viewYear, viewMonth + 1, 0).getDate();
		const cells: (number | null)[] = [];
		for (let i = 0; i < startDow; i++) cells.push(null);
		for (let d = 1; d <= total; d++) cells.push(d);
		while (cells.length % 7 !== 0) cells.push(null);
		return cells;
	});

	function dayISO(d: number) {
		return toISO(new Date(viewYear, viewMonth, d));
	}
	function isBooked(iso: string) {
		return booked.some((r) => iso >= r.start && iso <= r.end);
	}
	function isDisabled(d: number) {
		const iso = dayISO(d);
		return (min !== '' && iso < min) || isBooked(iso);
	}
	function isSelected(d: number) {
		return dayISO(d) === value;
	}

	function choose(d: number) {
		value = dayISO(d);
		open = false;
	}
	function toggle() {
		if (!open) setView(value);
		open = !open;
	}
	function onWindowClick(e: MouseEvent) {
		if (!open) return;
		if (rootEl?.contains(e.target as Node)) return;
		open = false;
	}

	const display = $derived(
		value ? parseISO(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Select date'
	);

	const hasBooked = $derived(booked.length > 0);
</script>

<svelte:window onclick={onWindowClick} />

<div bind:this={rootEl} class="relative">
	<input type="hidden" {name} {value} />
	<button
		type="button"
		onclick={toggle}
		aria-expanded={open}
		class="flex h-11 w-full items-center gap-2 rounded-md border border-ink-200 bg-ink-50 pr-2 pl-9 text-sm font-medium text-ink-800 outline-none transition focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100"
	>
		<Calendar size={16} class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-400" />
		<span class={value ? 'text-ink-900' : 'text-ink-400'}>{display}</span>
		<ChevronDown size={15} class="ml-auto shrink-0 text-ink-400" />
	</button>

	{#if open}
		<div class="absolute top-full left-0 z-30 mt-2 w-72 rounded-md border border-ink-200 bg-white p-3 shadow-lg">
			<div class="flex items-center justify-between">
				<button
					type="button"
					onclick={() => shift(-1)}
					aria-label="Previous month"
					class="grid h-8 w-8 place-items-center rounded-md text-ink-600 transition hover:bg-ink-100"
				>
					<ChevronLeft size={16} />
				</button>
				<span class="text-sm font-semibold text-ink-900">{monthLabel}</span>
				<button
					type="button"
					onclick={() => shift(1)}
					aria-label="Next month"
					class="grid h-8 w-8 place-items-center rounded-md text-ink-600 transition hover:bg-ink-100"
				>
					<ChevronRight size={16} />
				</button>
			</div>
			<div class="mt-2 grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-ink-400">
				{#each weekdays as d}<span>{d}</span>{/each}
			</div>
			<div class="mt-1 grid grid-cols-7 gap-1">
				{#each days as d}
					{#if d === null}
						<span></span>
					{:else}
						<button
							type="button"
							disabled={isDisabled(d)}
							onclick={() => choose(d)}
							title={isDisabled(d) ? 'Unavailable' : undefined}
							class="grid aspect-square place-items-center rounded-md text-xs font-medium transition {isDisabled(d)
								? 'cursor-not-allowed text-ink-300'
								: isSelected(d)
									? 'bg-brand-600 text-white'
									: 'text-ink-700 hover:bg-ink-100'}"
						>
							{d}
						</button>
					{/if}
				{/each}
			</div>
			{#if hasBooked}
				<p class="mt-2 border-t border-ink-100 pt-2 text-[11px] text-ink-400">
					Greyed dates are unavailable for this vehicle.
				</p>
			{/if}
		</div>
	{/if}
</div>
