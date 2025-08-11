<script lang="ts">
	import { T, useTask } from '@threlte/core';
	import { forceSimulation, forceLink, forceManyBody, forceCenter } from 'd3-force-3d';
	import * as THREE from 'three';

	import { starKey } from '$lib/client/api/constellations';
	import type {
		Constellation,
		Edge as IEdge,
		Star as IStar
	} from '$lib/shared/types/constellations';
	import type { Star as StarType } from '$lib/shared/types/constellations';
	import Edge from './Edge.svelte';
	import Star from './Star.svelte';

	const SCALE_STAR = 5;
	const EDGE_OPACITY_MIN = 0.15;

	interface D3ForceNode {
		index: number;
		x: number;
		y: number;
		z: number;
	}

	interface StarD3ForceNode extends D3ForceNode {
		star: StarType;
	}

	interface D3ForceLink {
		index: number;
		source: { index: number };
		target: { index: number };
	}

	interface Props {
		activeNodeId: string | null;
		constellation: Constellation;
		selectedNodeIds?: string[];
		showNameplates?: boolean;

		// Dagre specific
		linkWidth?: number;
		chargeStrength?: number;
		centerStrength?: number;
		alphaMin?: number;
		alphaDecay?: number;
		alphaTarget?: number;
		velocityDecay?: number;

		onStarButtonClick?: (star: StarType) => void;
		onStarClick?: (star: StarType, event: IntersectionEvent) => void;
		onEdgeAdd?: (sourceId: string, targetId: string) => void;
		onEdgeRemove?: (edge: IEdge) => void;
	}

	const {
		constellation,

		activeNodeId,
		selectedNodeIds = [],
		showNameplates,
		onStarButtonClick,
		onStarClick,
		onEdgeAdd,
		onEdgeRemove,

		linkWidth = 1,

		chargeStrength = -200,
		centerStrength = 1,

		alphaMin = 0,
		alphaDecay = 0.0228,
		alphaTarget = 0,
		velocityDecay = 0.4
	}: Props = $props();

	let stars = $state<StarD3ForceNode[]>([]);
	let links = $state<D3ForceLink[]>([]);
	let hoveredEdgeIndex = $state<number | null>(null);

	let simulation = $state<any>(null);
	let linkForce = $state<any>(null);

	$effect(() => {
		if (!simulation) {
			simulation = forceSimulation([], 3)
				.alphaMin(alphaMin)
				.alphaDecay(alphaDecay)
				.alphaTarget(alphaTarget)
				.velocityDecay(velocityDecay)
				.force('charge', forceManyBody().strength(chargeStrength))
				.force('center', forceCenter().strength(centerStrength))
				.stop();

			linkForce = forceLink([]);
			simulation.force('link', linkForce);
		}
	});

	$effect(() => {
		if (!simulation || !linkForce) return;

		const existingNodes = simulation.nodes();
		const existingNodeMap = new Map(existingNodes.map((node) => [node.id, node]));

		const nodes = constellation.stars.map((s: IStar, index: number) => {
			const existingNode = existingNodeMap.get(s.id);
			if (existingNode) {
				return {
					...existingNode,
					star: s,
					index
				};
			} else {
				return {
					star: s,
					id: s.id,
					index
				};
			}
		});

		const edges = constellation.edges.map((e: IEdge) => {
			const source = nodes.find((n) => n.star.id === e.sourceId);
			const target = nodes.find((n) => n.star.id === e.targetId);
			return { source, target };
		});

		simulation.nodes(nodes);

		linkForce.links(edges);

		simulation.alphaDecay(alphaDecay).velocityDecay(velocityDecay).alpha(1).restart();
	});

	const activeStarIndex = $derived.by(() => {
		return stars.findIndex((star) => star.star.id === activeNodeId);
	});

	const linkGeometry = $derived.by(() => {
		if (!links.length) return [];

		return links.map((link, i) => {
			const sourcePos = [
				stars[link.source.index]?.x || 0,
				stars[link.source.index]?.y || 0,
				stars[link.source.index]?.z || 0
			];
			const targetPos = [
				stars[link.target.index]?.x || 0,
				stars[link.target.index]?.y || 0,
				stars[link.target.index]?.z || 0
			];
			const direction = new THREE.Vector3(...targetPos).sub(new THREE.Vector3(...sourcePos));
			const length = direction.length();
			const center = new THREE.Vector3(...sourcePos).add(direction.multiplyScalar(0.5));
			const quaternion = new THREE.Quaternion();
			const up = new THREE.Vector3(0, 1, 0);
			quaternion.setFromUnitVectors(up, direction.normalize());

			return {
				center: [center.x, center.y, center.z] as [number, number, number],
				quaternion: quaternion.toArray() as [number, number, number, number],
				length,
				edge: constellation.edges[i]
			};
		});
	});

	const calculateEdgeOpacity = (i: number, activeIndex: number, totalLength: number): number => {
		if (activeIndex < 0) {
			return EDGE_OPACITY_MIN;
		}

		let distanceToActive = i >= activeIndex ? totalLength - i + activeIndex : activeIndex - i;

		const normalizedDistance = distanceToActive / totalLength;

		return Math.max(Math.exp(-5 * normalizedDistance), EDGE_OPACITY_MIN);
	};

	const onPointerEnter = (i: number) => {
		hoveredEdgeIndex = i;
	};

	const onPointerLeave = () => {
		hoveredEdgeIndex = null;
	};

	useTask(() => {
		if (!simulation || !linkForce) return;

		simulation.tick();
		stars = simulation.nodes();
		links = linkForce.links();
	});

	const handleKeyDown = (event: KeyboardEvent) => {
		if (event.key === 'Enter' && selectedNodeIds.length === 2 && onEdgeAdd) {
			const [sourceId, targetId] = selectedNodeIds;
			// Check if edge already exists
			const edgeExists = constellation.edges.some(
				(edge) => edge.sourceId === sourceId && edge.targetId === targetId
			);
			if (!edgeExists) {
				onEdgeAdd(sourceId, targetId);
			}
		}
	};

	$effect(() => {
		document.addEventListener('keydown', handleKeyDown);
		return () => {
			document.removeEventListener('keydown', handleKeyDown);
		};
	});
</script>

{#each linkGeometry as linkGeo, i (i)}
	<Edge
		edge={linkGeo.edge}
		index={i}
		{linkWidth}
		center={linkGeo.center}
		quaternion={linkGeo.quaternion}
		length={linkGeo.length}
		opacity={calculateEdgeOpacity(i, activeStarIndex, links.length) *
			(hoveredEdgeIndex === i ? 3.0 : 1)}
		isHovered={hoveredEdgeIndex === i}
		{onEdgeRemove}
		onPointerEnter={() => onPointerEnter(i)}
		onPointerLeave={() => onPointerLeave()}
	/>
{/each}

{#each stars as star (star.index)}
	<Star
		key={starKey(star.star)}
		index={star.star.providerOrder}
		isActive={star.index === activeStarIndex}
		isSelected={selectedNodeIds.includes(star.star.id)}
		metadata={star.star.metadata}
		position={[star.x || 0, star.y || 0, star.z || 0]}
		scale={SCALE_STAR}
		showNameplate={showNameplates}
		onClick={(event) => {
			onStarClick?.(star.star, event);
		}}
		onNameplateButtonClick={() => {
			onStarButtonClick?.(star.star);
		}}
	/>
{/each}
