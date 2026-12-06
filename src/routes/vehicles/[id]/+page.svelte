<script lang="ts">
	import { untrack } from 'svelte';
	import { page } from '$app/state';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import BadgeCheck from '@lucide/svelte/icons/badge-check';
	import Car from '@lucide/svelte/icons/car';
	import Check from '@lucide/svelte/icons/check';
	import Fuel from '@lucide/svelte/icons/fuel';
	import Gauge from '@lucide/svelte/icons/gauge';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import Star from '@lucide/svelte/icons/star';
	import Users from '@lucide/svelte/icons/users';
	import DatePicker from '#lib/components/DatePicker.svelte';
	import PublicFooter from '#lib/components/landing/PublicFooter.svelte';
	import PublicNav from '#lib/components/landing/PublicNav.svelte';
	import { money } from '#lib/data';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const vehicle = $derived(data.vehicle);
	const rate = $derived(vehicle.rate);
	const user = $derived(page.data.user);

	let start = $state(untrack(() => data.prefill.from) || '');
	let end = $state(untrack(() => data.prefill.to) || '');
	let pickup = $state(untrack(() => data.prefill.location) || 'Jakarta Pusat');
	let dropoff = $state(untrack(() => data.prefill.location) || 'Jakarta Pusat');

	const today = new Date().toISOString().slice(0, 10);

	// Re-populate fields when a submit fails validation (server returns `form`).
	$effect(() => {
		if (!form) return;
		start = form.start ?? '';
		end = form.end ?? '';
		pickup = form.pickup ?? 'Jakarta Pusat';
	});

	const locations = [
		'Balikpapan',
		'Bandara Halim Perdanakusuma',
		'Bandara Soekarno-Hatta',
		'Bandung',
		'Denpasar',
		'Jakarta Pusat',
		'Jakarta Selatan',
		'Makassar',
		'Medan',
		'Palembang',
		'Semarang',
		'Stasiun Gambir',
		'Surabaya',
		'Yogyakarta'
	];

	const days = $derived.by(() => {
		if (!start || !end) return 0;
		const ms = new Date(end).getTime() - new Date(start).getTime();
		if (Number.isNaN(ms) || ms <= 0) return 0;
		return Math.round(ms / 86_400_000);
	});
	const total = $derived(days * rate);
	const score = $derived(data.rating ? data.rating.avg.toFixed(1) : (4 + vehicle.utilization / 100).toFixed(1));
	const reviewCount = $derived(data.rating?.count ?? 0);
	const stars = $derived(Math.round(Number(score)));
</script>

<svelte:head>
	<title>{vehicle.name} — Bookar</title>
	<meta
		name="description"
		content="Book the {vehicle.name} ({vehicle.category}) from {money(rate)} per day. Free cancellation and insurance included."
	/>
</svelte:head>

<PublicNav />

<main class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
	<a
		href="/#fleet"
		class="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
	>
		<ArrowLeft size={16} /> Back to fleet
	</a>

	<div class="mt-5 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
		<div>
			<div
				class="flex h-64 items-center justify-center overflow-hidden rounded-lg border border-ink-200 bg-gradient-to-br from-brand-100 to-brand-50 text-brand-600"
			>
				{#if vehicle.imageUrl}
					<img src={vehicle.imageUrl} alt={vehicle.name} class="h-full w-full object-cover" />
				{:else}
					<Car size={140} strokeWidth={1} class="opacity-40" />
				{/if}
			</div>

			<div class="mt-5 flex flex-wrap items-center gap-3">
				<h1 class="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">{vehicle.name}</h1>
				<span
					class="rounded px-2 py-0.5 text-xs font-semibold capitalize {vehicle.status === 'available'
						? 'bg-emerald-50 text-emerald-700'
						: vehicle.status === 'rented'
							? 'bg-brand-50 text-brand-700'
							: 'bg-amber-50 text-amber-700'}"
				>
					{vehicle.status}
				</span>
			</div>
			<p class="mt-1 text-sm text-ink-500">
				{vehicle.category} · Plate {vehicle.plate}
			</p>

			<div class="mt-4 flex items-center gap-2">
				<span class="flex gap-0.5">
					{#each Array(5) as _, s}
						<Star size={15} class={s < stars ? 'fill-accent-500 text-accent-500' : 'text-ink-300'} />
					{/each}
				</span>
				<span class="text-sm font-semibold text-ink-800">{score}</span>
				<span class="text-sm text-ink-400">· {reviewCount} review{reviewCount === 1 ? '' : 's'}</span>
			</div>

			<div class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
				<div class="rounded-lg border border-ink-200 bg-white p-4">
					<Users size={18} class="text-brand-600" />
					<p class="mt-2 text-sm font-semibold text-ink-900">{vehicle.seats} seats</p>
					<p class="text-xs text-ink-400">Capacity</p>
				</div>
				<div class="rounded-lg border border-ink-200 bg-white p-4">
					<Gauge size={18} class="text-brand-600" />
					<p class="mt-2 text-sm font-semibold text-ink-900">{vehicle.transmission}</p>
					<p class="text-xs text-ink-400">Transmission</p>
				</div>
				<div class="rounded-lg border border-ink-200 bg-white p-4">
					<Fuel size={18} class="text-brand-600" />
					<p class="mt-2 text-sm font-semibold text-ink-900">{vehicle.fuel}</p>
					<p class="text-xs text-ink-400">Fuel</p>
				</div>
				<div class="rounded-lg border border-ink-200 bg-white p-4">
					<BadgeCheck size={18} class="text-brand-600" />
					<p class="mt-2 text-sm font-semibold text-ink-900">{vehicle.utilization}%</p>
					<p class="text-xs text-ink-400">Utilization</p>
				</div>
			</div>

			<ul class="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-emerald-700">
				<li class="inline-flex items-center gap-1.5"><Check size={15} /> Free cancellation</li>
				<li class="inline-flex items-center gap-1.5"><Check size={15} /> Insurance included</li>
				<li class="inline-flex items-center gap-1.5"><Check size={15} /> Instant confirmation</li>
			</ul>

			{#if data.reviews.length}
				<div class="mt-6">
					<h2 class="text-sm font-semibold text-ink-900">Reviews</h2>
					<ul class="mt-3 space-y-3">
						{#each data.reviews as r}
							<li class="rounded-lg border border-ink-200 bg-white p-4">
								<div class="flex items-center gap-1">
									{#each Array(5) as _, s}
										<Star size={14} class={s < r.rating ? 'fill-accent-500 text-accent-500' : 'text-ink-300'} />
									{/each}
									<span class="ml-2 text-xs text-ink-400">
										{new Date(r.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
									</span>
								</div>
								{#if r.comment}<p class="mt-2 text-sm text-ink-600">{r.comment}</p>{/if}
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		</div>

		<div>
			<div class="rounded-lg border border-ink-200 bg-white p-5 shadow-sm">
				<div class="flex items-baseline justify-between">
					<div>
						<span class="text-2xl font-bold text-ink-900">{money(rate)}</span>
						<span class="text-sm text-ink-400">/ day</span>
					</div>
					{#if days > 0}
						<span class="text-sm font-semibold text-ink-700">{days} day{days > 1 ? 's' : ''}</span>
					{/if}
				</div>

				{#if form?.message}
					<p class="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
						{form.message}
					</p>
				{/if}

				{#if user}
					<form method="POST" class="mt-4 space-y-3">
					<label class="block">
						<span class="mb-1.5 block text-sm font-medium text-ink-700">Pick-up location</span>
						<span class="relative block">
							<MapPin size={16} class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-400" />
							<select
								name="pickup"
								bind:value={pickup}
								class="h-11 w-full appearance-none rounded-md border border-ink-200 bg-ink-50 pr-3 pl-9 text-sm font-medium text-ink-800 outline-none transition focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100"
							>
								{#each locations as l}<option value={l}>{l}</option>{/each}
							</select>
						</span>
					</label>

					<label class="block">
						<span class="mb-1.5 block text-sm font-medium text-ink-700">Drop-off location</span>
						<span class="relative block">
							<MapPin size={16} class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-400" />
							<select
								name="dropoff"
								bind:value={dropoff}
								class="h-11 w-full appearance-none rounded-md border border-ink-200 bg-ink-50 pr-3 pl-9 text-sm font-medium text-ink-800 outline-none transition focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100"
							>
								{#each locations as l}<option value={l}>{l}</option>{/each}
							</select>
						</span>
					</label>

					<div class="grid grid-cols-2 gap-3">
						<div class="block">
							<span class="mb-1.5 block text-sm font-medium text-ink-700">Pick-up</span>
							<DatePicker name="start" bind:value={start} booked={data.booked} min={today} />
						</div>
						<div class="block">
							<span class="mb-1.5 block text-sm font-medium text-ink-700">Return</span>
							<DatePicker name="end" bind:value={end} booked={data.booked} min={start || today} />
						</div>
					</div>

					{#if days > 0}
						<div class="space-y-1.5 border-t border-ink-100 pt-3 text-sm">
							<div class="flex justify-between text-ink-600">
								<span>{money(rate)} × {days} day{days > 1 ? 's' : ''}</span>
								<span>{money(total)}</span>
							</div>
							<div class="flex justify-between text-ink-600">
								<span>Insurance & fees</span>
								<span class="text-emerald-700">Included</span>
							</div>
							<div class="flex justify-between text-base font-bold text-ink-900">
								<span>Total</span>
								<span>{money(total)}</span>
							</div>
						</div>
					{/if}

					<button
						type="submit"
						class="inline-flex h-11 w-full items-center justify-center rounded-md bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700"
					>
						Book now
					</button>
					<p class="text-center text-xs text-ink-400">No charge today. Free cancellation up to 24h before pickup.</p>
				</form>
				{:else}
					<div class="mt-4 rounded-md border border-ink-200 bg-ink-50 p-5 text-center">
						<p class="text-sm text-ink-600">Sign in to book this car.</p>
						<div class="mt-3 flex flex-col gap-2">
							<a
								href="/login?redirectTo={encodeURIComponent(`/vehicles/${vehicle.id}`)}"
								class="inline-flex h-11 items-center justify-center rounded-md bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
							>
								Sign in
							</a>
							<a
								href="/register?redirectTo={encodeURIComponent(`/vehicles/${vehicle.id}`)}"
								class="inline-flex h-11 items-center justify-center rounded-md border border-ink-200 bg-white px-5 text-sm font-semibold text-ink-700 transition hover:bg-ink-100"
							>
								Create account
							</a>
						</div>
					</div>
				{/if}
			</div>
		</div>
	</div>
</main>

<PublicFooter />
