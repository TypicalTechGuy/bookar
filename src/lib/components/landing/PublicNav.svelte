<script lang="ts">
	import { page } from '$app/state';
	import Car from '@lucide/svelte/icons/car';
	import Menu from '@lucide/svelte/icons/menu';
	import X from '@lucide/svelte/icons/x';

	let open = $state(false);
	const user = $derived(page.data.user);

	const links = [
		{ href: '/#fleet', label: 'Cars' },
		{ href: '/#how', label: 'How it works' },
		{ href: '/#features', label: 'Why Bookar' },
		{ href: '/#faq', label: 'Help' }
	];
</script>

<header class="sticky top-0 z-40 bg-brand-900 text-white">
	<div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
		<a href="/" class="flex items-center gap-2.5">
			<span class="grid h-9 w-9 place-items-center rounded-md bg-white text-brand-700">
				<Car size={20} />
			</span>
			<span class="text-lg font-extrabold tracking-tight">Bookar</span>
		</a>

		<nav class="ml-6 hidden items-center gap-1 md:flex">
			{#each links as link}
				<a
					href={link.href}
					class="rounded-md px-3 py-2 text-sm font-medium text-brand-100 transition hover:bg-white/10 hover:text-white"
				>
					{link.label}
				</a>
			{/each}
		</nav>

		<div class="ml-auto hidden items-center gap-2 sm:flex">
			{#if user}
				{#if user.role === 'admin'}
					<a
						href="/dashboard"
						class="rounded-md px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
					>
						Dashboard
					</a>
				{/if}
				<a
					href="/account"
					class="rounded-md px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
				>
					My bookings
				</a>
				<span class="px-2 text-sm text-brand-100">Hi, {user.name.split(' ')[0]}</span>
				<form method="POST" action="/logout">
					<button
						type="submit"
						class="rounded-md bg-white px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
					>
						Log out
					</button>
				</form>
			{:else}
				<a
					href="/login"
					class="rounded-md px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
				>
					Sign in
				</a>
				<a
					href="/register"
					class="rounded-md bg-white px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
				>
					Register
				</a>
			{/if}
		</div>

		<button
			type="button"
			class="ml-auto grid h-10 w-10 place-items-center rounded-md text-white transition hover:bg-white/10 sm:hidden"
			onclick={() => (open = !open)}
			aria-label="Toggle menu"
		>
			{#if open}<X size={20} />{:else}<Menu size={20} />{/if}
		</button>
	</div>

	{#if open}
		<div class="border-t border-white/10 bg-brand-900 px-4 py-3 sm:hidden">
			<nav class="flex flex-col">
				{#each links as link}
					<a
						href={link.href}
						onclick={() => (open = false)}
						class="rounded-md px-3 py-2.5 text-sm font-medium text-brand-100 transition hover:bg-white/10 hover:text-white"
					>
						{link.label}
					</a>
				{/each}
				{#if user}
					{#if user.role === 'admin'}
						<a
							href="/dashboard"
							onclick={() => (open = false)}
							class="mt-2 rounded-md px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
						>
							Dashboard
						</a>
					{/if}
					<a
						href="/account"
						onclick={() => (open = false)}
						class="mt-1 rounded-md px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
					>
						My bookings
					</a>
					<form method="POST" action="/logout">
						<button
							type="submit"
							class="mt-1 w-full rounded-md bg-white px-4 py-2.5 text-center text-sm font-semibold text-brand-700"
						>
							Log out
						</button>
					</form>
				{:else}
					<a
						href="/login"
						onclick={() => (open = false)}
						class="mt-2 rounded-md px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
					>
						Sign in
					</a>
					<a
						href="/register"
						onclick={() => (open = false)}
						class="mt-1 rounded-md bg-white px-4 py-2.5 text-center text-sm font-semibold text-brand-700"
					>
						Register
					</a>
				{/if}
			</nav>
		</div>
	{/if}
</header>
