import type { Constellation, Star, Edge } from '$lib/shared/types/constellations';
import {
	useQuery,
	useMutation,
	useQueryClient,
	type UseQueryOptions,
	type UseQueryStoreResult
} from '@sveltestack/svelte-query';
import { apiFetch } from './fetch';

export const starKey = (star: Star) => {
	return `star-${star.provider}:${star.providerTrackId}:${new Date(star.providerTimestamp).toISOString()}`;
};

const getConstellation = async (constellationId: string): Promise<Constellation> => {
	const url = `/api/constellations/${constellationId}`;
	return apiFetch(url).then((res) => res.json());
};

const getConstellations = async (options?: {
	limit: number;
	offset: number;
}): Promise<Constellation[]> => {
	const params = new URLSearchParams();
	if (options?.limit !== undefined) params.append('limit', options.limit.toString());
	if (options?.offset !== undefined) params.append('offset', options.offset.toString());
	const query = params.toString();
	const url = `/api/constellations${query ? `?${query}` : ''}`;
	return apiFetch(url).then((res) => res.json());
};

const addEdge = async (
	constellationId: string,
	sourceId: string,
	targetId: string
): Promise<Edge> => {
	const url = `/api/constellations/${constellationId}/edges`;
	return apiFetch(url, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ sourceId, targetId })
	}).then((res) => res.json());
};

const removeEdge = async (constellationId: string, edgeId: string): Promise<void> => {
	const url = `/api/constellations/${constellationId}/edges`;
	return apiFetch(url, {
		method: 'DELETE',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ id: edgeId })
	}).then((res) => res.json());
};

export const useConstellation = (
	constellationId: string,
	opts?: UseQueryOptions<Constellation>
): UseQueryStoreResult<Constellation> => {
	return useQuery(
		['constellation', constellationId],
		() => getConstellation(constellationId),
		opts
	);
};

export const useConstellations = (
	params: { limit: number; offset: number },
	opts?: UseQueryOptions<Constellation[]>
) => {
	return useQuery(['constellations', params], () => getConstellations(params), opts);
};

export const useAllConstellations = (
	opts?: UseQueryOptions<Constellation[]>
): UseQueryStoreResult<Constellation[]> => {
	const QUERY_KEY = 'constellations';

	return useQuery(
		QUERY_KEY,
		async () => {
			return await getConstellations();
		},
		opts
	);
};

export const useAddEdge = (constellationId: string) => {
	const queryClient = useQueryClient();

	return useMutation(
		({ sourceId, targetId }: { sourceId: string; targetId: string }) =>
			addEdge(constellationId, sourceId, targetId),
		{
			onSuccess: (newEdge) => {
				// Optimistically update the constellation cache
				queryClient.setQueryData(
					['constellation', constellationId],
					(oldData: Constellation | undefined): Constellation | undefined => {
						if (!oldData) return oldData;
						return {
							...oldData,
							edges: [...oldData.edges, newEdge]
						};
					}
				);
			}
		}
	);
};

export const useRemoveEdge = (constellationId: string) => {
	const queryClient = useQueryClient();

	return useMutation((edgeId: string) => removeEdge(constellationId, edgeId), {
		onSuccess: (_, edgeId) => {
			// Optimistically update the constellation cache
			queryClient.setQueryData(
				['constellation', constellationId],
				(oldData: Constellation | undefined): Constellation | undefined => {
					if (!oldData) return oldData;
					return {
						...oldData,
						edges: oldData.edges.filter((edge) => edge.id !== edgeId)
					};
				}
			);
		}
	});
};
