<script lang="ts">
	import { Button, ButtonGroup, Card } from 'flowbite-svelte';
	import { ConstellationEdgeMode } from '$lib/shared/types/constellations';
	import { type Provider } from '$lib/shared/types/music';

	interface Props {
		className?: string;
		edgeMode: ConstellationEdgeMode;
		providers: Provider[];
		onConstellationEdgeModeChange: (mode: ConstellationEdgeMode) => void;
	}

	let { providers, edgeMode, onConstellationEdgeModeChange, className = '' }: Props = $props();
</script>

<!-- Use Button, ButtonGroup instead of ButtonToggle, ButtonToggleGroup, because those latter components don't support a controlled 'value' or 'selected' prop.... -->
<Card class={`w-min p-4 ${className}`}>
	<ButtonGroup>
		<Button
			class={`text-primary dark:text-gray-500 ${
				edgeMode === ConstellationEdgeMode.CONSTELLATION
					? 'bg-orange-500 text-white dark:bg-orange-600 dark:text-white'
					: ''
			}`}
			color={edgeMode === ConstellationEdgeMode.CONSTELLATION ? 'orange' : 'light'}
			onclick={() => onConstellationEdgeModeChange(ConstellationEdgeMode.CONSTELLATION)}
		>
			Constellation
		</Button>
		<Button
			class={`text-primary dark:text-gray-500 ${
				edgeMode === ConstellationEdgeMode.PROVIDER
					? 'bg-orange-500 text-white dark:bg-orange-600 dark:text-white'
					: ''
			}`}
			color={edgeMode === ConstellationEdgeMode.PROVIDER ? 'orange' : 'light'}
			onclick={() => onConstellationEdgeModeChange(ConstellationEdgeMode.PROVIDER)}
		>
			Provider
		</Button>
	</ButtonGroup>
</Card>
