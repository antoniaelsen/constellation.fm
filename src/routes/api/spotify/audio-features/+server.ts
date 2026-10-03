import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';
import type { AudioFeatures } from '@spotify/web-api-ts-sdk';

import { createSpotifyOptions, getAudioFeatures } from '$lib/server/api/spotify-client';
import { getSpotifyAccessToken } from '$lib/server/stores/session';
import type { ETrackFeatures } from '$lib/shared/types/music';

function convertSpotifyAudioFeatures(features: AudioFeatures): ETrackFeatures {
	return {
		danceability: features.danceability,
		energy: features.energy,
		instrumentalness: features.instrumentalness,
		key: features.key,
		mode: features.mode === 1 ? 'major' : 'minor',
		tempo: features.tempo,
		timeSignature: {
			beatsPerBar: features.time_signature,
			beatType: 4 // Standard assumption for most music
		},
		valence: features.valence
	};
}

export const GET: RequestHandler = async ({ request, cookies }) => {
	const url = new URL(request.url);
	const trackIds = url.searchParams.get('ids')?.split(',') || [];

	if (trackIds.length === 0) {
		return json({ error: 'No track IDs provided' }, { status: 400 });
	}

	if (trackIds.length > 100) {
		return json({ error: 'Too many track IDs (max 100)' }, { status: 400 });
	}

	try {
		const tokens = await getSpotifyAccessToken(cookies);
		if (!tokens) {
			return json({ error: 'Not authenticated' }, { status: 401 });
		}

		const audioFeatures = await getAudioFeatures(trackIds, tokens);

		// Convert to our internal format and create a map by track ID
		const trackAudioFeaturesMap: Record<string, ETrackFeatures> = {};
		audioFeatures.forEach((features) => {
			if (features?.id) {
				trackAudioFeaturesMap[features.id] = convertSpotifyAudioFeatures(features);
			}
		});

		return json({ trackAudioFeaturesMap });
	} catch (error: any) {
		return json({ error: error.message }, { status: 500 });
	}
};