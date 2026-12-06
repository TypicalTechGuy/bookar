<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		title?: string;
		subtitle?: string;
		action?: Snippet;
		children: Snippet;
		class?: string;
		bodyClass?: string;
	};

	let {
		title,
		subtitle,
		action,
		children,
		class: className = '',
		bodyClass = ''
	}: Props = $props();
</script>

<section class="rounded-lg border border-ink-200 bg-white {className}">
	{#if title}
		<header class="flex items-start justify-between gap-3 border-b border-ink-100 px-5 py-4">
			<div>
				<h2 class="text-sm font-semibold text-ink-900">{title}</h2>
				{#if subtitle}<p class="mt-0.5 text-xs text-ink-500">{subtitle}</p>{/if}
			</div>
			{#if action}{@render action()}{/if}
		</header>
	{/if}
	<div class="p-5 {bodyClass}">
		{@render children()}
	</div>
</section>
