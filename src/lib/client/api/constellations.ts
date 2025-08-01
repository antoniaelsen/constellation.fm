import type { Constellation, Star } from '$lib/types/constellations';
import {
	useQuery,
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
