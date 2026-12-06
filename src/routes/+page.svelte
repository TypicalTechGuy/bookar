<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import BadgeCheck from '@lucide/svelte/icons/badge-check';
	import Calendar from '@lucide/svelte/icons/calendar';
	import Car from '@lucide/svelte/icons/car';
	import Check from '@lucide/svelte/icons/check';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import CreditCard from '@lucide/svelte/icons/credit-card';
	import Fuel from '@lucide/svelte/icons/fuel';
	import Gauge from '@lucide/svelte/icons/gauge';
	import Globe from '@lucide/svelte/icons/globe';
	import KeyRound from '@lucide/svelte/icons/key-round';
	import Phone from '@lucide/svelte/icons/phone';
	import Search from '@lucide/svelte/icons/search';
	import ShieldCheck from '@lucide/svelte/icons/shield-check';
	import Star from '@lucide/svelte/icons/star';
	import Users from '@lucide/svelte/icons/users';
	import Zap from '@lucide/svelte/icons/zap';
	import PublicFooter from '#lib/components/landing/PublicFooter.svelte';
	import PublicNav from '#lib/components/landing/PublicNav.svelte';
	import SearchCard from '#lib/components/landing/SearchCard.svelte';
	import { money, type Vehicle } from '#lib/data';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const vehicles = $derived(data.vehicles);

	function bookHref(id: string) {
		return data.searched
			? `/vehicles/${id}?from=${data.filters.from}&to=${data.filters.to}&location=${encodeURIComponent(data.filters.location)}`
			: `/vehicles/${id}`;
	}

	const categories = $derived(['All', ...new Set(vehicles.map((v) => v.category))]);

	const searchDays = $derived.by(() => {
		const { from, to } = data.filters;
		if (!from || !to || to <= from) return 0;
		const ms = new Date(to).getTime() - new Date(from).getTime();
		return Math.max(1, Math.round(ms / 86_400_000));
	});

	let category = $state('All');
	const featured = $derived(
		(category === 'All' ? vehicles : vehicles.filter((v) => v.category === category)).slice(0, 6)
	);

	const catTint: Record<string, string> = {
		Economy: 'from-sky-100 to-sky-50 text-sky-700',
		Sedan: 'from-indigo-100 to-indigo-50 text-indigo-700',
		SUV: 'from-emerald-100 to-emerald-50 text-emerald-700',
		Luxury: 'from-amber-100 to-amber-50 text-amber-700',
		Van: 'from-rose-100 to-rose-50 text-rose-700',
		Electric: 'from-brand-100 to-brand-50 text-brand-700'
	};

	function score(v: Vehicle) {
		return (4 + v.utilization / 100).toFixed(1);
	}
	function reviewCount(v: Vehicle) {
		return (v.utilization * 37).toLocaleString('id-ID');
	}

	const cities = [
		'Jakarta',
		'Surabaya',
		'Bandung',
		'Medan',
		'Semarang',
		'Denpasar',
		'Yogyakarta',
		'Makassar',
		'Palembang',
		'Balikpapan'
	];

	const stats = [
		{ icon: Car, value: '120+', label: 'Vehicles ready' },
		{ icon: Globe, value: '20', label: 'Cities served' },
		{ icon: Star, value: '4.9', label: 'Average rating' },
		{ icon: BadgeCheck, value: '30k+', label: 'Bookings made' }
	];

	const trust = [
		{ icon: ShieldCheck, text: 'Full insurance included' },
		{ icon: CreditCard, text: 'No hidden fees' },
		{ icon: Calendar, text: 'Free cancellation' },
		{ icon: Phone, text: '24/7 support' }
	];

	const steps = [
		{
			icon: Search,
			title: 'Search your dates',
			text: 'Enter a location and pickup times to compare every available car in real time.'
		},
		{
			icon: Calendar,
			title: 'Reserve in seconds',
			text: 'Pick your vehicle and confirm instantly. No paperwork, no waiting lists.'
		},
		{
			icon: KeyRound,
			title: 'Collect and drive',
			text: 'Grab the keys at the pickup point, or add door delivery at checkout.'
		}
	];

	const features = [
		{
			icon: Calendar,
			title: 'Free cancellation',
			text: 'Cancel up to 24 hours before pickup at no cost, no questions asked.'
		},
		{
			icon: CreditCard,
			title: 'No hidden fees',
			text: 'The price you see is the price you pay. Taxes and fees included.'
		},
		{
			icon: ShieldCheck,
			title: 'Insurance included',
			text: 'Every booking ships with full cover as standard, with optional excess cover.'
		},
		{
			icon: Phone,
			title: '24/7 support',
			text: 'Real people on call, day or night, wherever you happen to drive.'
		},
		{
			icon: Zap,
			title: 'Instant confirmation',
			text: 'No waiting lists. Your booking is confirmed the moment you pay.'
		},
		{
			icon: Gauge,
			title: 'Flexible mileage',
			text: 'Add unlimited kilometres for long trips whenever you need them.'
		}
	];

	const testimonials = [
		{
			name: 'Amara Okafor',
			role: 'Business traveller',
			score: '9.4',
			quote:
				'Booked a car at the airport in under two minutes. The pickup was exactly where they said it would be.'
		},
		{
			name: 'Daniel Kim',
			role: 'Weekend renter',
			score: '9.0',
			quote: 'No hidden fees, no queue, no paperwork. This is how car rental should work.'
		},
		{
			name: 'Sofia Rossi',
			role: 'Family holiday',
			score: '9.6',
			quote:
				'The van was spotless and the free cancellation saved us when plans changed at the last minute.'
		}
	];

	const faqs = [
		{
			q: 'What do I need to rent a car?',
			a: 'A valid driving licence, a government ID and a payment card. The minimum age is 21.'
		},
		{
			q: 'Can I cancel or change my booking?',
			a: 'Yes. You can change or cancel free of charge up to 24 hours before your pickup time.'
		},
		{
			q: 'Is insurance included in the price?',
			a: 'Full cover is included with every booking. Extra protection for the excess is optional.'
		},
		{
			q: 'Do you offer one-way rentals?',
			a: 'Yes. Choose different pickup and return locations at checkout where available in your city.'
		},
		{
			q: 'How do I get the keys?',
			a: 'Collect the keys from the pickup point, or add delivery to your door at checkout.'
		}
	];
</script>

<svelte:head>
	<title>Bookar — Compare and book rental cars</title>
	<meta
		name="description"
		content="Compare rental cars from 120+ vehicles across 20 cities. Free cancellation, full insurance included and no hidden fees. Book in minutes."
	/>
</svelte:head>

<PublicNav />

<main>
	<section class="bg-brand-900 text-white">
		<div class="mx-auto max-w-7xl px-4 pt-12 pb-32 sm:px-6 lg:px-8 lg:pt-16">
			<div class="max-w-3xl">
				<h1 class="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
					Find your rental car
				</h1>
				<p class="mt-3 max-w-xl text-base text-brand-100 sm:text-lg">
					Compare 120+ vehicles across 20 cities. Free cancellation, full insurance included and
					transparent pricing — always.
				</p>
				<ul class="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-brand-100">
					{#each trust as t}
						{@const Icon = t.icon}
						<li class="inline-flex items-center gap-2">
							<Icon size={16} class="text-accent-400" />
							{t.text}
						</li>
					{/each}
				</ul>
			</div>
		</div>
	</section>

	<section class="relative z-10 mx-auto -mt-24 max-w-7xl px-4 sm:px-6 lg:px-8">
		<SearchCard filters={data.filters} />
	</section>

	<section class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
		<div class="grid gap-4 rounded-lg border border-ink-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
			{#each stats as s, i}
				{@const Icon = s.icon}
				<div class="flex items-center gap-3">
					<span class="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-brand-50 text-brand-600">
						<Icon size={20} />
					</span>
					<div>
						<p class="text-xl font-bold tracking-tight text-ink-900">{s.value}</p>
						<p class="text-sm text-ink-500">{s.label}</p>
					</div>
				</div>
			{/each}
		</div>
	</section>

	<section id="fleet" class="mx-auto max-w-7xl scroll-mt-20 px-4 pb-6 sm:px-6 lg:px-8">
		<div class="flex flex-wrap items-end justify-between gap-4">
			<div>
				<h2 class="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
					Cars available for your trip
				</h2>
				<p class="mt-1.5 text-sm text-ink-500">
					Prices shown per day, taxes and fees included.
				</p>
			</div>
			<a
				href="/dashboard/vehicles"
				class="group inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
			>
				See all vehicles
				<ChevronRight size={16} class="transition group-hover:translate-x-0.5" />
			</a>
		</div>

		<div class="mt-5 flex flex-wrap gap-2">
			{#each categories as c}
				<button
					type="button"
					onclick={() => (category = c)}
					class="rounded-md border px-3.5 py-2 text-sm font-medium transition {category === c
						? 'border-brand-600 bg-brand-600 text-white'
						: 'border-ink-200 bg-white text-ink-600 hover:border-brand-400 hover:text-brand-700'}"
				>
					{c}
				</button>
			{/each}
		</div>

		<div class="mt-5 space-y-4">
			{#each featured as v, i (v.id)}
				{@const stars = Math.round(Number(score(v)))}
				<article
					class="grid gap-4 rounded-lg border border-ink-200 bg-white p-4 transition hover:border-brand-400 hover:shadow-md sm:grid-cols-[13rem_1fr_11rem]"
				>
					<div class="relative h-40 overflow-hidden rounded-md bg-gradient-to-br {catTint[v.category] ??
						'from-ink-100 to-ink-50 text-ink-500'} sm:h-full">
						{#if v.imageUrl}
							<img src={v.imageUrl} alt={v.name} class="absolute inset-0 h-full w-full object-cover" />
						{/if}
						<Car
							size={110}
							strokeWidth={1.1}
							class="absolute right-1 bottom-1 text-current opacity-25"
						/>
						<span
							class="absolute top-2 left-2 rounded bg-white/90 px-2 py-0.5 text-xs font-semibold text-ink-700"
						>
							{v.category}
						</span>
					</div>

					<div class="flex min-w-0 flex-col">
						<div class="flex flex-wrap items-center gap-2">
							<h3 class="text-lg font-bold text-ink-900">{v.name}</h3>
							<span
								class="rounded px-1.5 py-0.5 text-[11px] font-semibold capitalize {v.status ===
								'available'
									? 'bg-emerald-50 text-emerald-700'
									: v.status === 'rented'
										? 'bg-brand-50 text-brand-700'
										: 'bg-amber-50 text-amber-700'}"
							>
								{v.status}
							</span>
						</div>
						<p class="mt-1 text-xs text-ink-400">Plate {v.plate} · {v.category} class</p>

						<div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-600">
							<span class="inline-flex items-center gap-1.5"><Users size={14} /> {v.seats} seats</span>
							<span class="inline-flex items-center gap-1.5"><Gauge size={14} /> {v.transmission}</span>
							<span class="inline-flex items-center gap-1.5"><Fuel size={14} /> {v.fuel}</span>
						</div>

						<div class="mt-3 flex items-center gap-2">
							<span class="flex gap-0.5">
								{#each Array(5) as _, s}
									<Star
										size={14}
										class={s < stars ? 'fill-accent-500 text-accent-500' : 'text-ink-300'}
									/>
								{/each}
							</span>
							<span class="text-xs font-semibold text-ink-800">{score(v)}</span>
							<span class="text-xs text-ink-400">· {reviewCount(v)} reviews</span>
						</div>

						<ul class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-emerald-700">
							<li class="inline-flex items-center gap-1"><Check size={13} /> Free cancellation</li>
							<li class="inline-flex items-center gap-1"><Check size={13} /> Insurance included</li>
						</ul>
					</div>

					<div class="flex flex-col justify-between gap-3 border-t border-ink-100 pt-3 sm:items-end sm:border-t-0 sm:pt-0">
						<div class="text-left sm:text-right">
							<p class="text-xs text-ink-400">per day</p>
							<p class="text-2xl font-bold text-ink-900">{money(v.rate)}</p>
							{#if data.searched && searchDays > 0}
								<p class="text-xs text-ink-500">
									{money(v.rate * searchDays)} total · {searchDays} day{searchDays > 1 ? 's' : ''}
								</p>
							{/if}
						</div>
						<a
							href={bookHref(v.id)}
							class="inline-flex items-center justify-center gap-1.5 rounded-md bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
						>
							View deal
							<ArrowRight size={15} />
						</a>
					</div>
				</article>
			{/each}
		</div>
	</section>

	<section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
		<div class="overflow-hidden rounded-lg border border-ink-200 bg-white">
			<div class="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 px-5 py-4">
				<h2 class="text-lg font-bold text-ink-900">Popular pickup cities</h2>
				<p class="text-sm text-ink-500">Live availability in every location</p>
			</div>
			<div class="grid gap-px bg-ink-100 sm:grid-cols-2 lg:grid-cols-5">
				{#each cities as c}
					<a
						href="#fleet"
						class="group flex items-center gap-2 bg-white px-5 py-4 text-sm font-medium text-ink-700 transition hover:bg-brand-50"
					>
						<Globe size={16} class="text-brand-600" />
						{c}
						<ChevronRight size={15} class="ml-auto text-ink-300 group-hover:text-brand-600" />
					</a>
				{/each}
			</div>
		</div>
	</section>

	<section id="how" class="scroll-mt-20 border-y border-ink-200 bg-white py-14">
		<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
			<div class="mx-auto max-w-2xl text-center">
				<h2 class="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
					Three steps to the road
				</h2>
				<p class="mt-2 text-ink-500">From search to keys in hand, without the counter queue.</p>
			</div>
			<div class="mt-10 grid gap-6 md:grid-cols-3">
				{#each steps as step, i}
					{@const Icon = step.icon}
					<div class="flex gap-4 rounded-lg border border-ink-200 p-5">
						<span
							class="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-brand-600 text-white"
						>
							<Icon size={20} />
						</span>
						<div>
							<h3 class="font-semibold text-ink-900">
								<span class="mr-1.5 text-brand-600">{i + 1}.</span>{step.title}
							</h3>
							<p class="mt-1 text-sm text-ink-500">{step.text}</p>
						</div>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<section id="features" class="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8">
		<div class="max-w-2xl">
			<p class="text-sm font-semibold text-brand-600">Why book with Bookar</p>
			<h2 class="mt-1 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
				Everything included, nothing hidden
			</h2>
		</div>
		<div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
			{#each features as f, i}
				{@const Icon = f.icon}
				<div
					class="rounded-lg border border-ink-200 bg-white p-5 transition hover:border-brand-300 hover:shadow-sm"
				>
					<span class="grid h-10 w-10 place-items-center rounded-md bg-brand-50 text-brand-600">
						<Icon size={19} />
					</span>
					<h3 class="mt-3.5 font-semibold text-ink-900">{f.title}</h3>
					<p class="mt-1.5 text-sm text-ink-500">{f.text}</p>
				</div>
			{/each}
		</div>
	</section>

	<section class="border-y border-ink-200 bg-white py-14">
		<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
			<div class="max-w-2xl">
				<p class="text-sm font-semibold text-brand-600">Guest reviews</p>
				<h2 class="mt-1 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
					Rated 4.9 by 30,000+ drivers
				</h2>
			</div>
			<div class="mt-8 grid gap-5 md:grid-cols-3">
				{#each testimonials as t, i}
					<figure class="rounded-lg border border-ink-200 p-5">
						<div class="flex items-center justify-between">
							<div class="flex items-center gap-3">
								<span
									class="grid h-10 w-10 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white"
								>
									{t.name.charAt(0)}
								</span>
								<div>
									<p class="text-sm font-semibold text-ink-900">{t.name}</p>
									<p class="text-xs text-ink-500">{t.role}</p>
								</div>
							</div>
							<span
								class="rounded-md bg-brand-600 px-2 py-1 text-sm font-bold text-white"
								>{t.score}</span
							>
						</div>
						<div class="mt-3 flex gap-0.5">
							{#each Array(5) as _}
								<Star size={15} class="fill-accent-500 text-accent-500" />
							{/each}
						</div>
						<blockquote class="mt-3 text-sm text-ink-600">"{t.quote}"</blockquote>
					</figure>
				{/each}
			</div>
		</div>
	</section>

	<section id="faq" class="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8">
		<div>
			<h2 class="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
				Frequently asked questions
			</h2>
		</div>
		<div class="mt-6 divide-y divide-ink-200 overflow-hidden rounded-lg border border-ink-200 bg-white">
			{#each faqs as item}
				<details class="group">
					<summary
						class="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-ink-900 hover:bg-ink-50"
					>
						{item.q}
						<span class="text-ink-400 transition group-open:rotate-45 group-open:text-brand-600">
							<svg
								width="18"
								height="18"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								><path d="M12 5v14M5 12h14" /></svg
							>
						</span>
					</summary>
					<p class="px-5 pt-2 pb-5 text-sm text-ink-500">{item.a}</p>
				</details>
			{/each}
		</div>
	</section>

	<section class="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
		<div
			class="flex flex-col items-start justify-between gap-6 rounded-lg bg-brand-900 px-6 py-10 sm:flex-row sm:items-center sm:px-10"
		>
			<div>
				<h2 class="text-2xl font-bold tracking-tight text-white sm:text-3xl">
					Ready to hit the road?
				</h2>
				<p class="mt-2 max-w-lg text-brand-100">
					Book your next vehicle in minutes, or sign in to manage your fleet and bookings.
				</p>
			</div>
			<div class="flex flex-wrap gap-3">
				<a
					href="#fleet"
					class="inline-flex items-center gap-2 rounded-md bg-accent-500 px-5 py-3 text-sm font-semibold text-ink-900 transition hover:bg-accent-400"
				>
					Browse vehicles
				</a>
				<a
					href="/dashboard"
					class="inline-flex items-center gap-2 rounded-md border border-white/30 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
				>
					Open dashboard
					<ArrowRight size={16} />
				</a>
			</div>
		</div>
	</section>
</main>

<PublicFooter />
