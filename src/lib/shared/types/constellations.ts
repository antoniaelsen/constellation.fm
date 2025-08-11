import type { EPlaylistMetadata, ETrackMetadata, Provider } from './music';

export enum ConstellationEdgeMode {
	PROVIDER = 'provider',
	CONSTELLATION = 'constellation'
}

/**
 * A constellation is a collection of playlist stars and edges.
 */
export interface Constellation {
	id: string;
	userId: string;
	provider: Provider;
	providerPlaylistId: string;
	stars: Star[];
	edges: Edge[];
	metadata?: EPlaylistMetadata;
}

export interface ConstellationMetadata {
	playlist: EPlaylistMetadata;
	stars: ETrackMetadata[];
}

export interface ConstellationPrototype {
	provider: Provider;
	providerPlaylistId: string;
	stars: StarPrototype[];
	edges: EdgePrototype[];
}

export interface Edge {
	id: string;
	sourceId: string;
	targetId: string;
}

export interface EdgeAnonymous extends Omit<Edge, 'id'> {
	id?: string;
}

export interface EdgePrototype {
	source: StarPrototype;
	target: StarPrototype;
}

export interface Star extends StarPrototype {
	id: string;
	constellationId: string;
	metadata?: ETrackMetadata;
}

export interface StarPrototype {
	// The ISRC of the track, if available
	isrc: string | null;

	// The provider of the track (e.g. Spotify, SoundCloud, etc.)
	provider: Provider;

	// The ID of the track in the provider's API
	// note: in Spotify, this is either the Spotify ID, or the uri (if the track is local)
	providerTrackId: string;

	// The order (sequential) of the track in the provider's playlist
	providerOrder: number;

	// The datetime of the track in the provider's playlist (to differentiate between multiple instances of the same track)
	providerTimestamp: Date;

	// Whether the track is local to the user's library
	isLocal: boolean;
}
