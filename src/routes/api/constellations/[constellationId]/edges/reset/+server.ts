import { json } from '@sveltejs/kit';
import { getSpotifyPlaylistConstellation } from '$lib/server/utils/spotify';
import { syncEdges, syncStars } from '$lib/server/db/queries/constellations';
import { db } from '$lib/server/db';
import { constellations, edges } from '$lib/server/db/schema';
import { and, eq } from 'drizzle-orm';
import { Provider } from '$lib/shared/types/music';

export async function POST({ locals, params, request }) {
	const userId = locals.userId;
	if (!userId) {
		return json({ error: 'User not found' }, { status: 401 });
	}

	const constellationId = params.constellationId;
	if (!constellationId) {
		return json({ error: 'Constellation ID required' }, { status: 400 });
	}

	let provider: Provider;

	try {
		const body = await request.json();
		provider = body.provider;

		if (!provider || !Object.values(Provider).includes(provider)) {
			return json({ error: 'Valid provider field is required' }, { status: 400 });
		}
	} catch {
		return json({ error: 'Invalid JSON payload' }, { status: 400 });
	}

	const constellation = await db
		.select()
		.from(constellations)
		.where(and(eq(constellations.id, constellationId), eq(constellations.userId, userId)))
		.limit(1);

	if (!constellation.length) {
		return json({ error: 'Constellation not found' }, { status: 404 });
	}

	const { provider: constellationProvider, providerPlaylistId } = constellation[0];

	if (constellationProvider !== provider) {
		return json({ error: 'Provider mismatch' }, { status: 400 });
	}

	let prototype = null;

	switch (provider) {
		case Provider.SPOTIFY: {
			try {
				const { prototype: playlistPrototype } = await getSpotifyPlaylistConstellation(
					locals,
					providerPlaylistId
				);
				prototype = playlistPrototype;
			} catch (error) {
				return json({ error: 'Failed to fetch playlist from provider' }, { status: 500 });
			}
			break;
		}
		default:
			return json({ error: 'Unsupported provider' }, { status: 400 });
	}

	if (!prototype) {
		return json({ error: 'Failed to generate constellation prototype' }, { status: 500 });
	}

	await db.delete(edges).where(eq(edges.constellationId, constellationId));

	const stars = await syncStars(userId, constellationId, prototype.stars);

	await syncEdges(userId, constellationId, prototype.edges, stars);

	const updated = await db.select().from(edges).where(eq(edges.constellationId, constellationId));

	return json(updated, { status: 200 });
}
