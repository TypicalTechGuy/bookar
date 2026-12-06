<script lang="ts">
	import Eye from '@lucide/svelte/icons/eye';
	import EyeOff from '@lucide/svelte/icons/eye-off';
	import Lock from '@lucide/svelte/icons/lock';
	import Mail from '@lucide/svelte/icons/mail';
	import AuthCard from '#lib/components/auth/AuthCard.svelte';
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();

	let email = $state('');
	let password = $state('');
	let remember = $state(true);
	let show = $state(false);

	// Keep the email after a failed submit.
	$effect(() => {
		if (form?.email) email = form.email;
	});

	const field =
		'h-11 w-full rounded-md border border-ink-200 bg-ink-50 pr-3 pl-9 text-sm text-ink-800 outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100';
</script>

<svelte:head>
	<title>Sign in — Bookar</title>
	<meta name="description" content="Sign in to Bookar to manage your bookings and rental fleet." />
</svelte:head>

<AuthCard title="Sign in" subtitle="Welcome back. Sign in to manage your bookings.">
	{#if form?.message}
		<p class="mb-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
			{form.message}
		</p>
	{/if}

	<form method="POST" action="?/login" class="space-y-4">
		<label class="block">
			<span class="mb-1.5 block text-sm font-medium text-ink-700">Email</span>
			<span class="relative block">
				<Mail size={16} class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-400" />
				<input
					type="email"
					name="email"
					bind:value={email}
					required
					autocomplete="email"
					placeholder="you@example.com"
					class={field}
				/>
			</span>
		</label>

		<label class="block">
			<span class="mb-1.5 block text-sm font-medium text-ink-700">Password</span>
			<span class="relative block">
				<Lock size={16} class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-400" />
				<input
					type={show ? 'text' : 'password'}
					name="password"
					bind:value={password}
					required
					autocomplete="current-password"
					placeholder="Enter your password"
					class="{field} pr-10"
				/>
				<button
					type="button"
					onclick={() => (show = !show)}
					aria-label={show ? 'Hide password' : 'Show password'}
					class="absolute top-1/2 right-2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-ink-400 transition hover:bg-ink-100 hover:text-ink-600"
				>
					{#if show}<EyeOff size={16} />{:else}<Eye size={16} />{/if}
				</button>
			</span>
		</label>

		<div class="flex items-center justify-between">
			<label class="flex items-center gap-2 text-sm text-ink-600">
				<input type="checkbox" name="remember" bind:checked={remember} class="h-4 w-4 rounded border-ink-300 text-brand-600" />
				Remember me
			</label>
			<a href="/forgot-password" class="text-sm font-semibold text-brand-600 hover:text-brand-700">Forgot password?</a>
		</div>

		<button
			type="submit"
			class="inline-flex h-11 w-full items-center justify-center rounded-md bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700"
		>
			Sign in
		</button>
	</form>

	<p class="mt-6 text-center text-sm text-ink-500">
		New to Bookar?
		<a href="/register" class="font-semibold text-brand-600 hover:text-brand-700">Create an account</a>
	</p>
</AuthCard>
