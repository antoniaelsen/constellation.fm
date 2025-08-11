<script lang="ts">
	import { OrbitControls } from '@threlte/extras';
	import type { ComponentProps } from 'svelte';
	import { cubicOut } from 'svelte/easing';
	import { Tween } from 'svelte/motion';
	import * as THREE from 'three';
	import type { OrbitControls as OrbitControlsType } from 'three/examples/jsm/controls/OrbitControls.js';

	import { cameraStore } from '$lib/client/stores/camera';

	const DISTANCE_MAX = 2000;
	const DISTANCE_MIN = 400;

	interface OrbitControlsProps extends ComponentProps<typeof OrbitControls> {
		duration?: number;
	}
	let { duration = 2000, ...rest }: OrbitControlsProps = $props();

	let controls: any = $state<OrbitControlsType | null>(null);
	let ocTargetTween: Tween<{ x: number; y: number; z: number }> | null = new Tween(
		{ x: 0, y: 0, z: 0 },
		{ duration, easing: cubicOut }
	);
	let cameraPositionTween: Tween<{ x: number; y: number; z: number }> | null = null;

	const onStart = () => {
		$cameraStore.targetOCTarget = null;
		cameraPositionTween = null;
	};

	$effect(() => {
		// Add the orbit controller to the store
		if (!controls) return;
		$cameraStore.controls = controls;

		const currentTarget = controls.target.clone();
		ocTargetTween = new Tween(
			{ x: currentTarget.x, y: currentTarget.y, z: currentTarget.z },
			{ duration, easing: cubicOut }
		);
		ocTargetTween.target = {
			x: currentTarget.x,
			y: currentTarget.y,
			z: currentTarget.z
		};
	});

	$effect(() => {
		// If store's orbit control target changes, update tween
		if (!$cameraStore.controls || !$cameraStore.targetOCTarget || !$cameraStore.isTracking) return;

		const newTarget = $cameraStore.targetOCTarget;
		const currentTarget = controls.target.clone();

		ocTargetTween = new Tween(
			{ x: currentTarget.x, y: currentTarget.y, z: currentTarget.z },
			{ duration, easing: cubicOut }
		);

		ocTargetTween.target = {
			x: newTarget.x,
			y: newTarget.y,
			z: newTarget.z
		};

		const currentCameraPosition = $cameraStore.controls.object.position;
		const distance = currentCameraPosition.distanceTo(newTarget);
		if (distance > DISTANCE_MAX) {
			const direction = new THREE.Vector3()
				.subVectors(newTarget, currentCameraPosition)
				.normalize();
			const newPosition = newTarget.clone().add(direction.multiplyScalar(-DISTANCE_MAX));
			cameraPositionTween = new Tween(
				{ x: currentCameraPosition.x, y: currentCameraPosition.y, z: currentCameraPosition.z },
				{ duration, easing: cubicOut }
			);
			cameraPositionTween.target = {
				x: newPosition.x,
				y: newPosition.y,
				z: newPosition.z
			};
		} else if (distance < DISTANCE_MIN) {
			const direction = new THREE.Vector3()
				.subVectors(newTarget, currentCameraPosition)
				.normalize();
			const newPosition = newTarget.clone().add(direction.multiplyScalar(-DISTANCE_MIN));
			cameraPositionTween = new Tween(
				{ x: currentCameraPosition.x, y: currentCameraPosition.y, z: currentCameraPosition.z },
				{ duration, easing: cubicOut }
			);
			cameraPositionTween.target = {
				x: newPosition.x,
				y: newPosition.y,
				z: newPosition.z
			};
		}
	});

	$effect(() => {
		// If orbit control target's tween's current value changes, update orbit control's target
		if (
			!$cameraStore.controls ||
			!$cameraStore.targetOCTarget ||
			!$cameraStore.isTracking ||
			!ocTargetTween
		)
			return;

		const current = ocTargetTween.current;
		$cameraStore.controls.target.set(current.x, current.y, current.z);
		$cameraStore.controls.update();
	});

	$effect(() => {
		// If camera position tween current value changes, update camera's position
		if (!$cameraStore.controls || !$cameraStore.isTracking || !cameraPositionTween) return;

		const current = cameraPositionTween.current;
		$cameraStore.controls.object.position.set(current.x, current.y, current.z);
		$cameraStore.controls.update();
	});
</script>

<OrbitControls {...rest} bind:ref={controls} onstart={onStart} />
