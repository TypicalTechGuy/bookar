<script lang="ts">
	import { toneClasses, type Tone } from '#lib/status';

	type Props = {
		label: string;
		tone?: Tone;
		class?: string;
	};

	let { label, tone = 'slate', class: className = '' }: Props = $props();
</script>

<span
	class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset {toneClasses[
		tone
	]} {className}"
>
	{label}
</span>
