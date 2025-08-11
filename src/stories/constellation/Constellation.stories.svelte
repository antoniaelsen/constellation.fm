<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { fn } from '@storybook/test';
	import Constellation from '$lib/client/components/constellations/Constellation.svelte';
	import SceneDecorator from '../decorators/SceneDecorator.svelte';
	import { CONSTELLATIONS } from '../mocks/constellations';
	import type { Constellation as ConstellationType } from '$lib/shared/types/constellations';

	const { Story } = defineMeta({
		title: 'constellations/Constellation',
		component: Constellation,
		decorators: [() => SceneDecorator as any],
		tags: ['autodocs'],
		parameters: {
			layout: 'fullscreen'
		},
		args: {}
	});

	const CONSTELLATION = CONSTELLATIONS[0];
</script>

<Story
	name="Basic"
	args={{
		activeNodeId: '',
		showNameplates: true,
		constellation: CONSTELLATION,
		selectedNodeIds: [],
		onStarClick: fn(),
		onStarButtonClick: fn(),
		onEdgeAdd: fn(),
		onEdgeRemove: fn()
	}}
>
	{#snippet template(args)}
		<Constellation
			activeNodeId={args.activeNodeId}
			constellation={args.constellation}
			showNameplates={args.showNameplates}
			selectedNodeIds={args.selectedNodeIds}
			onStarClick={(star, e) => {
				if (!e.nativeEvent.shiftKey) {
					return;
				}
				if (args.selectedNodeIds.includes(star.id)) {
					args.selectedNodeIds = args.selectedNodeIds.filter((id) => id !== star.id);
				} else {
					if (args.selectedNodeIds.length >= 2) {
						args.selectedNodeIds = [args.selectedNodeIds[1], star.id];
					} else {
						args.selectedNodeIds.push(star.id);
					}
				}
				args.onStarClick?.(star, e);
			}}
			onStarButtonClick={args.onStarButtonClick}
			onEdgeAdd={(sourceId, targetId) => {
				// Check if edge already exists
				const edgeExists = args.constellation.edges.some(
					(edge) => edge.sourceId === sourceId && edge.targetId === targetId
				);
				if (!edgeExists) {
					// Create new edge with mock ID
					const newEdge = {
						id: crypto.randomUUID(),
						sourceId,
						targetId
					};
					args.constellation = {
						...args.constellation,
						edges: [...args.constellation.edges, newEdge]
					};
					// Clear selection
					args.selectedNodeIds = [];
				}
				args.onEdgeAdd?.(sourceId, targetId);
			}}
			onEdgeRemove={(edge) => {
				args.constellation = {
					...args.constellation,
					edges: args.constellation.edges.filter((e) => e.id !== edge.id)
				};
				args.onEdgeRemove?.(edge);
			}}
		/>
	{/snippet}
</Story>
