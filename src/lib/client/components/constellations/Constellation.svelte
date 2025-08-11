<script lang="ts">
	import { T, useTask } from '@threlte/core';
	import { forceSimulation, forceLink, forceManyBody, forceCenter } from 'd3-force-3d';
	import * as THREE from 'three';

	import { starKey } from '$lib/client/api/constellations';
	import type {
		Star as IStar,
		Edge as IEdge,
		EdgeAnonymous as IEdgeAnonymous
	} from '$lib/shared/types/constellations';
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
		star: IStar;
	}

	interface D3ForceLink {
		index: number;
		source: { index: number };
		target: { index: number };
	}

	interface Props {
		activeNodeId: string | null;

		edges: IEdgeAnonymous[];
		stars: IStar[];

		selectedNodeIds: string[];
		showNameplates?: boolean;

		// Dagre specific
		linkWidth?: number;
		chargeStrength?: number;
		centerStrength?: number;
		alphaMin?: number;
		alphaDecay?: number;
		alphaTarget?: number;
		velocityDecay?: number;

		onStarButtonClick?: (star: IStar) => void;
		onStarClick?: (star: IStar, event: IntersectionEvent) => void;
		onEdgeAdd?: (sourceId: string, targetId: string) => void;
		onEdgeRemove?: (edge: IEdge) => void;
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

		linkWidth = 1,

		chargeStrength = -200,
		centerStrength = 1,

		alphaMin = 0,
		alphaDecay = 0.0228,
		alphaTarget = 0,
		velocityDecay = 0.4
	}: Props = $props();

	let nodes = $state<StarD3ForceNode[]>([]);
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

		const existingNodes = simulation.nodes() as StarD3ForceNode[];
		const existingNodeMap = new Map<string, StarD3ForceNode>(
			existingNodes.map((node: StarD3ForceNode) => [node.star.id, node])
		);

		const nodes = stars.map((s: IStar, index: number): Omit<StarD3ForceNode, 'x' | 'y' | 'z'> => {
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
					index
				};
			}
		});

		const links = edges.map((e: IEdgeAnonymous) => {
			const source = nodes.find((n) => n.star.id === e.sourceId);
			const target = nodes.find((n) => n.star.id === e.targetId);
			return { source, target };
		});

		simulation.nodes(nodes);

		linkForce.links(links);

		simulation.alphaDecay(alphaDecay).velocityDecay(velocityDecay).alpha(1).restart();
	});

	const activeStarIndex = $derived.by(() => {
		return nodes.findIndex((node) => node.star.id === activeNodeId);
	});

	const linkGeometry = $derived.by(() => {
		if (!links.length) return [];

		return links.map((link, i) => {
			const sourcePos = [
				nodes[link.source.index]?.x || 0,
				nodes[link.source.index]?.y || 0,
				nodes[link.source.index]?.z || 0
			];
			const targetPos = [
				nodes[link.target.index]?.x || 0,
				nodes[link.target.index]?.y || 0,
				nodes[link.target.index]?.z || 0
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
				edge: edges[i]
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
		nodes = simulation.nodes();
		links = linkForce.links();
	});

	const handleKeyDown = (event: KeyboardEvent) => {
		if (event.key === 'Enter' && selectedNodeIds.length === 2 && onEdgeAdd) {
			const [sourceId, targetId] = selectedNodeIds;
			// Check if edge already exists
			const edgeExists = edges.some(
				(edge: IEdgeAnonymous) => edge.sourceId === sourceId && edge.targetId === targetId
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
		onEdgeRemove={linkGeo.edge.id ? onEdgeRemove : undefined}
		onPointerEnter={() => onPointerEnter(i)}
		onPointerLeave={() => onPointerLeave()}
	/>
{/each}

{#each nodes as node (node.index)}
	<Star
		key={starKey(node.star)}
		index={node.star.providerOrder}
		isActive={node.index === activeStarIndex}
		isSelected={selectedNodeIds.includes(node.star.id)}
		metadata={node.star.metadata}
		position={[node.x || 0, node.y || 0, node.z || 0]}
		scale={SCALE_STAR}
		showNameplate={showNameplates}
		onClick={(event) => {
			onStarClick?.(node.star, event);
		}}
		onNameplateButtonClick={() => {
			onStarButtonClick?.(node.star);
		}}
	/>
{/each}
