<script lang="ts">
	import { useThrelte } from '@threlte/core';
	import * as THREE from 'three';
	import { untrack } from 'svelte';

	import { starKey } from '$lib/client/api/constellations';
	import Constellation from '$lib/client/components/constellations/Constellation.svelte';
	import { type Star, type EdgeAnonymous, type Edge } from '$lib/shared/types/constellations';

	interface Props {
		activeNodeId: string;

		edges: EdgeAnonymous[];
		stars: Star[];

		selectedNodeIds?: string[];
		showNameplates?: boolean;

		onStarButtonClick?: (star: Star) => void;
		onStarClick?: (star: Star, event: IntersectionEvent) => void;
		onEdgeAdd?: (sourceId: string, targetId: string) => void;
		onEdgeRemove?: (edge: Edge) => void;
		setControlsTarget?: (position: THREE.Vector3) => void;
	}

	const {
		activeNodeId,
		stars,
		edges,
		selectedNodeIds = [],
		showNameplates,
		onStarButtonClick,
		onStarClick,
		onEdgeAdd,
		onEdgeRemove,
		setControlsTarget
	}: Props = $props();

	const { scene } = useThrelte();

	$effect(() => {
		const activeStar = stars.find((star) => star.id === activeNodeId);
		if (activeStar) {
			const key = starKey(activeStar);
			const obj = untrack(() => scene.getObjectByName(key));
			if (obj) {
				untrack(() => setControlsTarget?.(obj.position.clone()));
			}
		}
	});
</script>

{#if stars?.length}
	<Constellation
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
{/if}
