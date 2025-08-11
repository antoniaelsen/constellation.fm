<script lang="ts">
	import ConstellationDagre from '$lib/client/components/constellations/ConstellationDagre.svelte';
	import type { Star, Edge, EdgeAnonymous } from '$lib/shared/types/constellations';

	interface Props {
		activeNodeId: string | null;
		edges: EdgeAnonymous[];
		stars: Star[];
		selectedNodeIds: string[];
		showNameplates: boolean;
		onStarButtonClick?: (star: Star) => void;
		onStarClick?: (star: Star, event: IntersectionEvent) => void;
		onEdgeAdd?: (sourceId: string, targetId: string) => void;
		onEdgeRemove?: (edge: Edge) => void;
	}

	let {
		activeNodeId,
		edges,
		stars,
		selectedNodeIds,
		showNameplates,
		onStarButtonClick,
		onStarClick,
		onEdgeAdd,
		onEdgeRemove
	}: Props = $props();
</script>

<ConstellationDagre
	{activeNodeId}
	{edges}
	{stars}
	{selectedNodeIds}
	{showNameplates}
	{onStarButtonClick}
	{onStarClick}
	{onEdgeAdd}
	{onEdgeRemove}
/>
