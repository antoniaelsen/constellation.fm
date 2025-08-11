<script lang="ts">
	import { T } from '@threlte/core';
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import type { EdgeAnonymous as IEdgeAnonymous } from '$lib/shared/types/constellations';
	import * as THREE from 'three';

	const SCALE_LINK = 0.5;
	const WIDTH_LINK_HOVER = 15;
	const COLOR_LINK_DEFAULT = 'white';
	const COLOR_LINK_HOVER = 'red';

	interface Props {
		edge: IEdgeAnonymous;
		index: number;
		isHovered: boolean;

		linkWidth: number;
		center: [number, number, number];
		quaternion: [number, number, number, number];
		length: number;
		opacity: number;
		onEdgeRemove?: (edge: IEdgeAnonymous) => void;
		onPointerEnter: () => void;
		onPointerLeave: () => void;
	}

	let {
		edge,
		center,
		quaternion,
		linkWidth,
		length,
		opacity,
		isHovered,
		onEdgeRemove,
		onPointerEnter,
		onPointerLeave
	}: Props = $props();

	const tcolor = new Tween(COLOR_LINK_DEFAULT, {
		duration: 2000,
		easing: cubicOut,
		interpolate: (a, b) => (t: number) => {
			const ca = new THREE.Color(a);
			const cb = new THREE.Color(b);
			const result = ca.lerp(cb, t);
			const str = `rgb(${Math.round(result.r * 255)}, ${Math.round(result.g * 255)}, ${Math.round(result.b * 255)})`;
			return str;
		}
	});

	const topOpacity = new Tween(1, {
		duration: 1000,
		easing: cubicOut
	});

	$effect(() => {
		if (isHovered) {
			if (edge.id === undefined) {
				return;
			}
			tcolor.target = COLOR_LINK_HOVER;
		} else {
			tcolor.target = COLOR_LINK_DEFAULT;
		}
	});

	$effect(() => {
		topOpacity.target = opacity;
	});

	const handlePointerEnter = () => {
		onPointerEnter();
	};

	const handlePointerLeave = () => {
		onPointerLeave();
	};

	const handleClick = (event: IntersectionEvent) => {
		const altKey = event.nativeEvent.altKey;
		if (altKey && edge.id !== undefined) {
			onEdgeRemove?.(edge);
		}
	};
</script>

{#if linkWidth > 0}
	<T.Group
		position={center}
		{quaternion}
		onpointerenter={handlePointerEnter}
		onpointerleave={handlePointerLeave}
		onclick={handleClick}
	>
		<!-- Main link mesh -->
		<T.Mesh>
			<T.CylinderGeometry args={[linkWidth * SCALE_LINK, linkWidth * SCALE_LINK, length, 8]} />
			<T.MeshBasicMaterial color={tcolor.current} transparent {opacity} />
		</T.Mesh>

		<!-- Cone mesh -->
		<!-- <T.Mesh>
			<T.ConeGeometry args={[linkWidth * SCALE_LINK * 5, length / 8, 8]} />
			<T.MeshBasicMaterial color={tcolor.current} transparent {opacity} />
		</T.Mesh> -->

		<!-- Invisible hover mesh -->
		<T.Mesh>
			<T.CylinderGeometry
				args={[WIDTH_LINK_HOVER * SCALE_LINK, WIDTH_LINK_HOVER * SCALE_LINK, length, 8]}
			/>
			<T.MeshBasicMaterial color="black" transparent opacity={0} />
		</T.Mesh>
	</T.Group>
{/if}
