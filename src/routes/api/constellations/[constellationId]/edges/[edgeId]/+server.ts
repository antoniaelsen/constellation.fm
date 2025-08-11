import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { constellations, edges } from '$lib/server/db/schema';
import { and, eq } from 'drizzle-orm';

export async function DELETE({ locals, params }) {
	const userId = locals.userId;
	if (!userId) {
		return json({ error: 'User not found' }, { status: 401 });
	}

	const constellationId = params.constellationId;
	const edgeId = params.edgeId;

	if (!constellationId) {
		return json({ error: 'Constellation ID required' }, { status: 400 });
	}

	if (!edgeId) {
		return json({ error: 'Edge ID required' }, { status: 400 });
	}

	const constellation = await db
		.select()
		.from(constellations)
		.where(and(eq(constellations.id, constellationId), eq(constellations.userId, userId)))
		.limit(1);

	if (!constellation.length) {
		return json({ error: 'Constellation not found' }, { status: 404 });
	}

	const edge = await db
		.select()
		.from(edges)
		.where(and(eq(edges.id, edgeId), eq(edges.constellationId, constellationId)))
		.limit(1);

	if (!edge.length) {
		return json({ error: 'Edge not found' }, { status: 404 });
	}

	await db.delete(edges).where(eq(edges.id, edgeId));

	return json({ id: edgeId }, { status: 200 });
}
