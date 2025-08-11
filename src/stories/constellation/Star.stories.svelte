<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Star from '$lib/client/components/constellations/Star.svelte';
	import { fn } from '@storybook/test';

	import { starKey } from '$lib/client/api/constellations';
	import type { Star as StarType } from '$lib/shared/types/constellations';
	import { Provider } from '$lib/shared/types/music';
	import SceneDecorator from '../decorators/SceneDecorator.svelte';
	import { mockTrack } from '../mocks/constellations';

	const MOCK_TRACK = mockTrack();
	const MOCK_STAR: StarType = {
		id: '1',
		constellationId: '1',
		provider: Provider.SPOTIFY,
		providerTrackId: '1',
		providerTimestamp: new Date(),
		providerOrder: 0,
		isLocal: false,
		isrc: '1',
		metadata: MOCK_TRACK
	};

	const { Story } = defineMeta({
		title: 'constellations/Star',
		component: Star,
		decorators: [() => SceneDecorator as any],
		tags: ['autodocs'],
		parameters: {
			layout: 'fullscreen'
		},
		args: {
			onClick: fn(),
			onNameplateButtonClick: fn()
		}
	});
</script>

<Story
	name="Basic"
	args={{
		activeColor: 'cyan',
		color: 'white',
		scale: 1,
		showNameplate: true,
		index: 0,
		isActive: false,
		isSelected: false,
		metadata: MOCK_TRACK,
		onClick: fn(),
		onNameplateButtonClick: fn()
	}}
>
	{#snippet template(args)}
		<Star
			activeColor={args.activeColor}
			color={args.color}
			index={args.index}
			isActive={args.isActive}
			isSelected={args.isSelected}
			key={starKey(MOCK_STAR)}
			position={[0, 0, 0]}
			metadata={args.metadata}
			scale={args.scale}
			showNameplate={args.showNameplate}
			onClick={(e: IntersectionEvent) => {
				args.onClick?.(e);
				if (!e.nativeEvent.altKey) {
					return;
				}

				args.isSelected = !args.isSelected;
			}}
			onNameplateButtonClick={() => {
				args.onNameplateButtonClick?.();
			}}
		/>
	{/snippet}
</Story>
