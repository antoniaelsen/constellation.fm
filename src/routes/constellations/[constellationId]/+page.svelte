<script lang="ts">
	import { Canvas } from '@threlte/core';
	import { Stars } from '@threlte/extras';
	import * as THREE from 'three';
	import { untrack } from 'svelte';

	import { page } from '$app/stores';
	import { useConstellation, useAddEdge, useRemoveEdge } from '$lib/client/api/constellations';
	import { usePlaybackStart, useAudioFeatures } from '$lib/client/api/spotify';
	import ConstellationHoC from '$lib/client/components/constellations/ConstellationHoC.svelte';
	import ConstellationToolPanel from '$lib/client/components/constellations/ConstellationToolPanel.svelte';
	import Scene from '$lib/client/components/constellations/Scene.svelte';
	import { cameraStore } from '$lib/client/stores/camera';
	import { playerState } from '$lib/client/stores/player';
	import { type Star, type Edge, ConstellationEdgeMode } from '$lib/shared/types/constellations';
	import { Provider } from '$lib/shared/types/music';

	const DEFAULT_PROVIDERS = [Provider.SPOTIFY];

	const getActiveNodeId = (stars: Star[], playerState: typeof $playerState) => {
		const { current, next, previous } = playerState.window;
		if (!current) {
			return null;
		}

		const indices =
			$req.data?.stars
				.sort((a: Star, b: Star) => a.providerOrder - b.providerOrder)
				.map((star, i) => ({
					star,
					i
				}))
				.filter(({ star }) => star.providerTrackId === current.providerTrackId) ?? [];

		if (indices.length === 0) {
			return null;
		}

		if (indices.length === 1) {
			return indices[0].star.id;
		}

		while (indices.length > 1) {
			const i = indices[0].i;
			if (next) {
				if (i + 1 >= stars.length) {
					indices.shift();
					continue;
				}
				if (stars[i + 1].providerTrackId !== next.providerTrackId) {
					indices.shift();
					continue;
				}
			}
			if (previous) {
				if (i - 1 < 0) {
					indices.pop();
					continue;
				}
				if (stars[i - 1].providerTrackId !== previous.providerTrackId) {
					indices.pop();
					continue;
				}
			}

			return stars[i].id;
		}

		return null;
	};

	const req = $derived(
		useConstellation($page.params.constellationId!, { retry: false, refetchOnWindowFocus: false })
	);

	const mPlay = usePlaybackStart();
	const mAddEdge = $derived(useAddEdge($page.params.constellationId!));
	const mRemoveEdge = $derived(useRemoveEdge($page.params.constellationId!));

	let activeNodeId = $derived(getActiveNodeId($req.data?.stars ?? [], $playerState));
	let edgeMode = $state<ConstellationEdgeMode>(ConstellationEdgeMode.CONSTELLATION);
	let selectedNodeIds = $state<string[]>([]);

	const onConstellationEdgeModeChange = (mode: ConstellationEdgeMode) => {
		if (mode === null) {
			return;
		}
		edgeMode = mode;
	};

	const onEdgeAdd = async (sourceId: string, targetId: string) => {
		try {
			await $mAddEdge.mutateAsync({ sourceId, targetId });
			// Clear selection after successful edge creation
			selectedNodeIds = [];
		} catch (error) {
			console.error('Failed to add edge:', error);
		}
	};

	const onEdgeRemove = async (edge: Edge) => {
		try {
			await $mRemoveEdge.mutateAsync(edge.id);
		} catch (error) {
			console.error('Failed to remove edge:', error);
		}
	};

	const onStarButtonClick = async (star: Star) => {
		const { currentDevice } = $playerState;
		if (!currentDevice?.id) {
			return;
		}

		const uri = $req.data?.metadata?.uri;
		if (!uri) {
			return;
		}

		const position = star.providerOrder;

		await $mPlay.mutateAsync({
			deviceId: currentDevice.id,
			positionMs: 0,
			contextUri: uri,
			offset: { position }
		});
	};

	const onStarClick = (star: Star, event: IntersectionEvent) => {
		const e = event.nativeEvent;
		if (!e.shiftKey) {
			return;
		}

		const starId = star.id;
		const currentIndex = selectedNodeIds.indexOf(starId);

		if (currentIndex >= 0) {
			// Deselect if already selected
			selectedNodeIds = selectedNodeIds.filter((id) => id !== starId);
		} else {
			// Add to selection, limit to 2
			if (selectedNodeIds.length >= 2) {
				selectedNodeIds = [selectedNodeIds[1], starId];
			} else {
				selectedNodeIds = [...selectedNodeIds, starId];
			}
		}
	};

	const setControlsTarget = (position: THREE.Vector3) => {
		const target = new THREE.Vector3(position.x, position.y, position.z);

		untrack(() => ($cameraStore.targetOCTarget = target));
	};

	let edgesProvider = $derived.by(() => {
		const stars = $req.data?.stars ?? [];
		const starMap = Object.fromEntries(stars.map((star) => [star.providerOrder, star]));

		const providerOrderEdges = [];
		for (let i = 0; i < stars.length - 1; i++) {
			const a = starMap[i];
			const b = starMap[i + 1];
			if (!a || !b) {
				return [];
			}
			providerOrderEdges.push({
				sourceId: a.id,
				targetId: b.id
			});
		}
		return providerOrderEdges;
	});

	let edges = $derived.by(() => {
		if (edgeMode === ConstellationEdgeMode.PROVIDER) {
			return edgesProvider;
		}
		return $req.data?.edges ?? [];
	});
</script>

<div class="relative flex flex-grow">
	<Canvas>
		<Scene>
			<Stars factor={30} depth={1000} speed={1} />
			{#if $req.data}
				<ConstellationHoC
					activeNodeId={`${activeNodeId}`}
					{edges}
					stars={$req.data.stars}
					{selectedNodeIds}
					showNameplates={true}
					{onStarButtonClick}
					{onStarClick}
					{onEdgeAdd}
					{onEdgeRemove}
					{setControlsTarget}
				/>
			{/if}
		</Scene>
	</Canvas>

	<ConstellationToolPanel
		className="fixed top-4 right-4 z-10"
		{edgeMode}
		providers={DEFAULT_PROVIDERS}
		{onConstellationEdgeModeChange}
	/>
</div>
