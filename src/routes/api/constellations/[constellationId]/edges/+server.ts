import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { constellations, edges, stars } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';

export async function POST({ locals, params, request }) {
	const userId = locals.userId;
	if (!userId) {
		return json({ error: 'User not found' }, { status: 401 });
	}

	const constellationId = params.constellationId;
	if (!constellationId) {
		return json({ error: 'Constellation ID required' }, { status: 400 });
	}

	let sourceId: string;
	let targetId: string;

	try {
		const body = await request.json();
		sourceId = body.sourceId;
		targetId = body.targetId;

		if (!sourceId || !targetId) {
			return json({ error: 'sourceId and targetId are required' }, { status: 400 });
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

	const sourceStars = await db
		.select()
		.from(stars)
		.where(and(eq(stars.id, sourceId), eq(stars.constellationId, constellationId)))
		.limit(1);

	const targetStars = await db
		.select()
		.from(stars)
		.where(and(eq(stars.id, targetId), eq(stars.constellationId, constellationId)))
		.limit(1);

	if (!sourceStars.length || !targetStars.length) {
		return json({ error: 'Source or target star not found' }, { status: 404 });
	}

	const existingEdges = await db
		.select()
		.from(edges)
		.where(
			and(
				eq(edges.constellationId, constellationId),
				eq(edges.sourceId, sourceId),
				eq(edges.targetId, targetId)
			)
		)
		.limit(1);

	if (existingEdges.length) {
		return json({ error: 'Edge already exists' }, { status: 409 });
	}

	const [newEdge] = await db
		.insert(edges)
		.values({
			constellationId,
			sourceId,
			targetId
		})
		.returning();

	return json(newEdge, { status: 200 });
}
