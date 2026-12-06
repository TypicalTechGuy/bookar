<script lang="ts">
	import Calendar from '@lucide/svelte/icons/calendar';
	import Car from '@lucide/svelte/icons/car';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import Search from '@lucide/svelte/icons/search';

	type Field = 'location' | 'pickup' | 'dropoff' | 'type';

	let { filters }: { filters?: { type?: string; from?: string; to?: string; location?: string } } =
		$props();

	let location = $state('Jakarta Pusat');
	let pickup = $state(new Date().toISOString().slice(0, 10));
	let dropoff = $state(new Date(Date.now() + 4 * 86_400_000).toISOString().slice(0, 10));
	let type = $state('Any vehicle');

	// Reflect the current search params (set by the GET form) into the fields.
	$effect(() => {
		if (filters?.location) location = filters.location;
		if (filters?.from) pickup = filters.from;
		if (filters?.to) dropoff = filters.to;
		if (filters?.type) type = filters.type;
	});

	let open = $state<Field | null>(null);
	let showAll = $state(true);
	let active = $state(-1);
	let rootEl: HTMLDivElement;

	const locations = [
		'Jakarta Pusat',
		'Jakarta Selatan',
		'Bandara Soekarno-Hatta',
		'Bandara Halim Perdanakusuma',
		'Stasiun Gambir',
		'Bandung',
		'Surabaya',
		'Medan',
		'Semarang',
		'Denpasar',
		'Yogyakarta',
		'Makassar',
		'Palembang',
		'Balikpapan'
	].sort((a, b) => a.localeCompare(b));

	const types = ['Any vehicle', 'Economy', 'Sedan', 'SUV', 'Luxury', 'Van', 'Electric'];

	const filtered = $derived(
		showAll ? locations : locations.filter((l) => l.toLowerCase().includes(location.trim().toLowerCase()))
	);

	// --- date helpers ---
	function parseISO(s: string) {
		const [y, m, d] = s.split('-').map(Number);
		return new Date(y, m - 1, d);
	}
	function toISO(d: Date) {
		const m = String(d.getMonth() + 1).padStart(2, '0');
		const day = String(d.getDate()).padStart(2, '0');
		return `${d.getFullYear()}-${m}-${day}`;
	}
	function fmt(s: string) {
		return parseISO(s).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
	}

	let viewYear = $state(2026);
	let viewMonth = $state(9);

	function setView(iso: string) {
		const d = parseISO(iso);
		viewYear = d.getFullYear();
		viewMonth = d.getMonth();
	}
	function shiftMonth(delta: number) {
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
	function isSelected(d: number) {
		const iso = dayISO(d);
		return (open === 'pickup' && iso === pickup) || (open === 'dropoff' && iso === dropoff);
	}

	// --- open / close ---
	function openField(f: Field) {
		open = f;
		if (f === 'location') {
			showAll = true;
			active = -1;
		} else if (f === 'pickup') setView(pickup);
		else if (f === 'dropoff') setView(dropoff);
	}
	function toggleField(f: Field) {
		if (open === f) open = null;
		else openField(f);
	}

	function choose(value: string) {
		location = value;
		open = null;
	}
	function selectDay(d: number) {
		const iso = dayISO(d);
		if (open === 'pickup') {
			pickup = iso;
			open = 'dropoff';
			setView(iso);
		} else {
			dropoff = iso;
			open = null;
		}
	}
	function chooseType(t: string) {
		type = t;
		open = null;
	}

	function onLocationInput() {
		open = 'location';
		showAll = false;
		active = -1;
	}
	function onLocationKeydown(e: KeyboardEvent) {
		if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
			e.preventDefault();
			openField('location');
			return;
		}
		if (open !== 'location') return;
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			active = Math.min(active + 1, filtered.length - 1);
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			active = Math.max(active - 1, 0);
		} else if (e.key === 'Enter') {
			if (active >= 0 && filtered[active]) {
				e.preventDefault();
				choose(filtered[active]);
			}
		} else if (e.key === 'Escape') {
			open = null;
			active = -1;
		}
	}

	function onWindowClick(e: MouseEvent) {
		if (!open) return;
		if (rootEl?.contains(e.target as Node)) return;
		open = null;
		active = -1;
	}
</script>

<svelte:window onclick={onWindowClick} />

<div bind:this={rootEl} class="relative">
	<form
		method="GET"
		action="/"
		class="grid rounded-lg border border-ink-300 bg-white shadow-lg shadow-ink-900/5 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto]"
	>
		<input type="hidden" name="from" value={pickup} />
		<input type="hidden" name="to" value={dropoff} />
		<input type="hidden" name="type" value={type} />
		<div class="relative flex flex-col gap-1 px-4 py-3">
			<span class="text-xs font-semibold tracking-wide text-ink-500">Pick-up location</span>
			<span class="flex items-center gap-2">
				<MapPin size={17} class="shrink-0 text-brand-600" />
				<input
					type="text"
					name="location"
					bind:value={location}
					onfocus={() => openField('location')}
					oninput={onLocationInput}
					onkeydown={onLocationKeydown}
					placeholder="Search a city or hub"
					autocomplete="off"
					role="combobox"
					aria-expanded={open === 'location'}
					aria-controls="pickup-locations"
					class="w-full border-0 bg-transparent p-0 text-sm font-medium text-ink-900 outline-none placeholder:text-ink-400"
				/>
			</span>

			{#if open === 'location'}
				<ul
					id="pickup-locations"
					role="listbox"
					class="absolute top-full left-0 z-30 mt-2 max-h-64 w-72 overflow-auto rounded-md border border-ink-200 bg-white py-1 shadow-lg"
				>
					{#if filtered.length}
						{#each filtered as l, i}
							<li role="option" aria-selected={i === active}>
								<button
									type="button"
									onmousedown={(e) => e.preventDefault()}
									onclick={() => choose(l)}
									class="flex w-full items-center gap-2 px-3 py-2 text-left text-sm {i === active
										? 'bg-brand-50 text-brand-700'
										: 'text-ink-700 hover:bg-ink-50'}"
								>
									<MapPin size={14} class="shrink-0 text-ink-400" />
									{l}
								</button>
							</li>
						{/each}
					{:else}
						<li class="px-3 py-2 text-sm text-ink-400">No matches</li>
					{/if}
				</ul>
			{/if}
		</div>

		<div class="relative flex flex-col gap-1 border-t border-ink-200 px-4 py-3 sm:border-t-0 sm:border-l">
			<span class="text-xs font-semibold tracking-wide text-ink-500">Pick-up date</span>
			<button
				type="button"
				onclick={() => toggleField('pickup')}
				aria-expanded={open === 'pickup'}
				class="flex items-center gap-2 text-left text-sm font-medium text-ink-900"
			>
				<Calendar size={17} class="shrink-0 text-brand-600" />
				<span>{fmt(pickup)}</span>
				<ChevronDown size={15} class="ml-auto shrink-0 text-ink-400" />
			</button>

			{#if open === 'pickup'}
				{@render calendar()}
			{/if}
		</div>

		<div class="relative flex flex-col gap-1 border-t border-ink-200 px-4 py-3 lg:border-t-0 lg:border-l">
			<span class="text-xs font-semibold tracking-wide text-ink-500">Return date</span>
			<button
				type="button"
				onclick={() => toggleField('dropoff')}
				aria-expanded={open === 'dropoff'}
				class="flex items-center gap-2 text-left text-sm font-medium text-ink-900"
			>
				<Calendar size={17} class="shrink-0 text-brand-600" />
				<span>{fmt(dropoff)}</span>
				<ChevronDown size={15} class="ml-auto shrink-0 text-ink-400" />
			</button>

			{#if open === 'dropoff'}
				{@render calendar()}
			{/if}
		</div>

		<div
			class="relative flex flex-col gap-1 border-t border-l-0 border-ink-200 px-4 py-3 sm:border-l lg:border-t-0 lg:border-l"
		>
			<span class="text-xs font-semibold tracking-wide text-ink-500">Vehicle type</span>
			<button
				type="button"
				onclick={() => toggleField('type')}
				aria-expanded={open === 'type'}
				class="flex items-center gap-2 text-left text-sm font-medium text-ink-900"
			>
				<Car size={17} class="shrink-0 text-brand-600" />
				<span>{type}</span>
				<ChevronDown size={15} class="ml-auto shrink-0 text-ink-400" />
			</button>

			{#if open === 'type'}
				<ul
					role="listbox"
					class="absolute top-full left-0 z-30 mt-2 w-56 rounded-md border border-ink-200 bg-white py-1 shadow-lg"
				>
					{#each types as t}
						<li role="option" aria-selected={t === type}>
							<button
								type="button"
								onclick={() => chooseType(t)}
								class="flex w-full items-center gap-2 px-3 py-2 text-left text-sm {t === type
									? 'bg-brand-50 text-brand-700'
									: 'text-ink-700 hover:bg-ink-50'}"
							>
								<Car size={14} class="shrink-0 text-ink-400" />
								{t}
							</button>
						</li>
					{/each}
				</ul>
			{/if}
		</div>

		<div class="flex border-t border-ink-200 px-2.5 py-2.5 lg:border-t-0 lg:border-l">
			<button
				type="submit"
				class="inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand-600 px-6 text-sm font-semibold text-white transition hover:bg-brand-700 lg:w-auto"
			>
				<Search size={18} />
				Search
			</button>
		</div>
	</form>
</div>

{#snippet calendar()}
	<div class="absolute top-full left-0 z-30 mt-2 w-72 rounded-md border border-ink-200 bg-white p-3 shadow-lg">
		<div class="flex items-center justify-between">
			<button
				type="button"
				onclick={() => shiftMonth(-1)}
				aria-label="Previous month"
				class="grid h-8 w-8 place-items-center rounded-md text-ink-600 transition hover:bg-ink-100"
			>
				<ChevronLeft size={16} />
			</button>
			<span class="text-sm font-semibold text-ink-900">{monthLabel}</span>
			<button
				type="button"
				onclick={() => shiftMonth(1)}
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
						onclick={() => selectDay(d)}
						class="grid aspect-square place-items-center rounded-md text-xs font-medium transition {isSelected(d)
							? 'bg-brand-600 text-white'
							: 'text-ink-700 hover:bg-ink-100'}"
					>
						{d}
					</button>
				{/if}
			{/each}
		</div>
	</div>
{/snippet}
