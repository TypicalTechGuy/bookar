<script lang="ts">
	import Fuel from '@lucide/svelte/icons/fuel';
	import Gauge from '@lucide/svelte/icons/gauge';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Plus from '@lucide/svelte/icons/plus';
	import Search from '@lucide/svelte/icons/search';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import Users from '@lucide/svelte/icons/users';
	import X from '@lucide/svelte/icons/x';
	import Badge from '#lib/components/Badge.svelte';
	import { money, type Vehicle, type VehicleStatus } from '#lib/data';
	import { vehicleStatus } from '#lib/status';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const categories = ['Economy', 'Sedan', 'SUV', 'Luxury', 'Van', 'Electric'];
	const fuelTypes = ['Petrol', 'Diesel', 'Electric', 'Hybrid'];
	const statusOptions: VehicleStatus[] = ['available', 'rented', 'maintenance'];

	let category = $state('All');
	let query = $state('');

	const showForm = $derived(Boolean(data.editing) || (data.adding && !form?.success));

	const filtered = $derived(
		data.vehicles.filter((v) => {
			const matchesCategory = category === 'All' || v.category === category;
			const q = query.trim().toLowerCase();
			const matchesQuery =
				q === '' || [v.name, v.plate, v.category].some((f) => f.toLowerCase().includes(q));
			return matchesCategory && matchesQuery;
		})
	);

	const summary = $derived([
		{ label: 'Total vehicles', value: data.vehicles.length, tone: 'text-ink-900' },
		{
			label: 'Available',
			value: data.vehicles.filter((v) => v.status === 'available').length,
			tone: 'text-emerald-600'
		},
		{
			label: 'Rented',
			value: data.vehicles.filter((v) => v.status === 'rented').length,
			tone: 'text-brand-600'
		},
		{
			label: 'Maintenance',
			value: data.vehicles.filter((v) => v.status === 'maintenance').length,
			tone: 'text-amber-600'
		}
	]);

	function barColor(util: number) {
		if (util >= 85) return 'bg-brand-500';
		if (util >= 60) return 'bg-emerald-500';
		return 'bg-amber-500';
	}

	const field =
		'h-10 w-full rounded-md border border-ink-200 bg-ink-50 px-3 text-sm text-ink-800 outline-none transition focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100';
	const labelCls = 'mb-1.5 block text-sm font-medium text-ink-700';
</script>

<div class="mx-auto max-w-7xl space-y-6">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div>
			<h2 class="text-2xl font-bold tracking-tight text-ink-900">Fleet</h2>
			<p class="text-sm text-ink-500">Manage vehicles, availability and pricing</p>
		</div>
		<a
			href="?add"
			class="inline-flex h-10 items-center gap-2 rounded-md bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700"
		>
			<Plus size={17} />
			Add vehicle
		</a>
	</div>

	{#if form?.message}
		<p class="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{form.message}</p>
	{:else if form?.success}
		<p class="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
			{form.success}
		</p>
	{/if}

	{#if showForm}
		<div class="rounded-lg border border-brand-200 bg-white p-5">
			<div class="flex items-center justify-between">
				<h3 class="font-semibold text-ink-900">{data.editing ? `Edit ${data.editing.name}` : 'Add vehicle'}</h3>
				<a href="/dashboard/vehicles" class="grid h-8 w-8 place-items-center rounded-md text-ink-400 hover:bg-ink-100 hover:text-ink-700" aria-label="Close">
					<X size={16} />
				</a>
			</div>
			<form
				method="POST"
				action={data.editing ? '?/update' : '?/create'}
				class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
			>
				{#if data.editing}
					<input type="hidden" name="code" value={data.editing.id} />
				{/if}
				{@render fields(data.editing)}
				<div class="flex items-end gap-2 sm:col-span-2 lg:col-span-3">
					<button
						type="submit"
						class="inline-flex h-10 items-center gap-2 rounded-md bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
					>
						{data.editing ? 'Save changes' : 'Add vehicle'}
					</button>
					<a
						href="/dashboard/vehicles"
						class="inline-flex h-10 items-center rounded-md border border-ink-200 bg-white px-4 text-sm font-semibold text-ink-700 transition hover:bg-ink-50"
					>
						Cancel
					</a>
				</div>
			</form>
		</div>
	{/if}

	<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
		{#each summary as s}
			<div class="rounded-lg border border-ink-200 bg-white p-5">
				<p class="text-sm font-medium text-ink-500">{s.label}</p>
				<p class="mt-2 text-2xl font-bold tracking-tight {s.tone}">{s.value}</p>
			</div>
		{/each}
	</div>

	<div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
		<div class="flex flex-wrap gap-1">
			{#each ['All', ...categories] as c}
				<button
					type="button"
					onclick={() => (category = c)}
					class="rounded-lg px-3 py-1.5 text-sm font-medium transition {category === c
						? 'bg-brand-600 text-white'
						: 'text-ink-600 hover:bg-ink-100'}"
				>
					{c}
				</button>
			{/each}
		</div>
		<label class="relative lg:w-64">
			<Search size={16} class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-400" />
			<input
				type="search"
				bind:value={query}
				placeholder="Search by name or plate"
				class="h-10 w-full rounded-md border border-ink-200 bg-white pr-3 pl-9 text-sm text-ink-800 outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
			/>
		</label>
	</div>

	<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
		{#each filtered as v (v.id)}
			{@const s = vehicleStatus(v.status)}
			<article class="flex flex-col rounded-lg border border-ink-200 bg-white p-5">
				{#if v.imageUrl}
					<div class="-mx-5 -mt-5 mb-4 h-36 overflow-hidden rounded-t-lg bg-ink-100">
						<img src={v.imageUrl} alt={v.name} class="h-full w-full object-cover" />
					</div>
				{/if}
				<div class="flex items-start justify-between gap-3">
					<div class="min-w-0">
						<h3 class="truncate font-semibold text-ink-900">{v.name}</h3>
						<div class="mt-1 flex items-center gap-2 text-xs text-ink-400">
							<span class="font-mono">{v.plate}</span>
							<span>Â·</span>
							<span>{v.category}</span>
						</div>
					</div>
					<Badge label={s.label} tone={s.tone} />
				</div>

				<div class="mt-4 flex items-center gap-4 text-xs text-ink-500">
					<span class="inline-flex items-center gap-1.5"><Users size={14} /> {v.seats} seats</span>
					<span class="inline-flex items-center gap-1.5"><Gauge size={14} /> {v.transmission}</span>
					<span class="inline-flex items-center gap-1.5"><Fuel size={14} /> {v.fuel}</span>
				</div>

				<div class="mt-4">
					<div class="flex items-center justify-between text-xs">
						<span class="text-ink-500">Utilization</span>
						<span class="font-semibold text-ink-700">{v.utilization}%</span>
					</div>
					<div class="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
						<div class="h-full rounded-full {barColor(v.utilization)}" style="width: {v.utilization}%"></div>
					</div>
				</div>

				<div class="mt-4 flex items-center justify-between border-t border-ink-100 pt-4">
					<div>
						<p class="text-lg font-bold text-ink-900">{money(v.rate)}</p>
						<p class="text-xs text-ink-400">per day</p>
					</div>
					<div class="flex items-center gap-1.5 text-xs text-ink-400">
						<MapPin size={13} />
						Jakarta Pusat
					</div>
				</div>

				<div class="mt-4 flex items-center gap-2">
					<a
						href="?edit={v.id}"
						class="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md border border-ink-200 bg-white text-sm font-semibold text-ink-700 transition hover:bg-ink-50"
					>
						<Pencil size={15} /> Edit
					</a>
					<form
						method="POST"
						action="?/delete"
						class="flex-1"
						onsubmit={(e) => {
							if (!confirm(`Remove ${v.name} from the fleet?`)) e.preventDefault();
						}}
					>
						<input type="hidden" name="code" value={v.id} />
						<button
							type="submit"
							class="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-rose-200 bg-rose-50 text-sm font-semibold text-rose-600 transition hover:bg-rose-100"
						>
							<Trash2 size={15} /> Remove
						</button>
					</form>
				</div>
			</article>
		{:else}
			<p class="col-span-full rounded-lg border border-dashed border-ink-300 py-16 text-center text-sm text-ink-400">
				No vehicles match your filters.
			</p>
		{/each}
	</div>
</div>

{#snippet fields(v?: Vehicle)}
	<label>
		<span class={labelCls}>Name</span>
		<input name="name" class={field} value={v?.name ?? ''} placeholder="Toyota Avanza" required />
	</label>
	<label>
		<span class={labelCls}>Type</span>
		<select name="type" class={field} value={v?.category ?? 'Sedan'}>
			{#each categories as c}<option value={c}>{c}</option>{/each}
		</select>
	</label>
	<label>
		<span class={labelCls}>Plate</span>
		<input name="plate" class={field} value={v?.plate ?? ''} placeholder="B 2213 ABC" required />
	</label>
	<label>
		<span class={labelCls}>Daily rate</span>
		<input type="number" name="dailyRate" min="0" class={field} value={v?.rate ?? 500000} required />
	</label>
	<label>
		<span class={labelCls}>Seats</span>
		<input type="number" name="seats" min="1" class={field} value={v?.seats ?? 5} />
	</label>
	<label>
		<span class={labelCls}>Transmission</span>
		<select name="transmission" class={field} value={v?.transmission ?? 'Automatic'}>
			<option value="Automatic">Automatic</option>
			<option value="Manual">Manual</option>
		</select>
	</label>
	<label>
		<span class={labelCls}>Fuel</span>
		<select name="fuel" class={field} value={v?.fuel ?? 'Petrol'}>
			{#each fuelTypes as f}<option value={f}>{f}</option>{/each}
		</select>
	</label>
	<label>
		<span class={labelCls}>Status</span>
		<select name="status" class={field} value={v?.status ?? 'available'}>
			{#each statusOptions as st}<option value={st}>{st}</option>{/each}
		</select>
	</label>
	<label>
		<span class={labelCls}>Utilization (%)</span>
		<input type="number" name="utilization" min="0" max="100" class={field} value={v?.utilization ?? 0} />
	</label>
	<label class="sm:col-span-2 lg:col-span-3">
		<span class={labelCls}>Image URL</span>
		<input name="imageUrl" class={field} value={v?.imageUrl ?? ''} placeholder="https://example.com/car.jpg" />
	</label>
{/snippet}

