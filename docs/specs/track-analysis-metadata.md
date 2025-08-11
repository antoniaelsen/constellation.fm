# Specs

## Track Analysis Metadata

The goal of this featureset is to retrieve and render track metadata in the UI. Metadata such as temp/bpm, key, energy.

### Task 1 - Fetching Spotify Track Analysis Data for a Constellation

The UI should, on the constellation page, make requests for audio features for each of a constellation's tracks. This request should be routed through the backend, to spotify. The backend should cache spotify responses -- ideally not just by the spotify endpoint in the existing spotify cache in `spotify-client.ts`, but perhaps in a new subcache specifically for this track audio features endpoint (so that data can be cached per-track / per-track-id, up to N tracks metadata can be stored and assembled into responses, where N could be 2048 to begin with)

This spotify API endpoint can be used: https://developer.spotify.com/documentation/web-api/reference/get-several-audio-features (use the corresponding call in the `spotify-client.ts`). The batch request should be used (sending multiple spotify track ids in the request).

More concretely,

- the constellations/[constellationId] page should make requests for ALL tracks audio features, and pass it into the Constellation HoC component (for now as a 'trackAudioFeaturesMap' map or object, where the spotify track id is the key).
- that constellation page should use a hook defined in src/lib/client/api/spotify that fetches all track analysis through the backend. Since the spotify audio-features API endpoint supports a max of 100 tracks in the request, this hook / the hooks inner fetch method should handle a multi-request batch
- the backend should implement a GET method at `api/spotify/audio-features` that calls into the `spotify-client.ts`
- that spotify client should be extended to have a new cache specifically for the audio-features method, where instead of the response being cached, parts of the responses are cached per-track, so that any new request comprised of all previously seen track ids is considered a cache hit, and the response can be reassembled (up to 2048 songs cached, for up to 1 day)
- The constellation HoC compnent doesnt need to do anything with the passed in trackAudioFeaturesMap just yet
