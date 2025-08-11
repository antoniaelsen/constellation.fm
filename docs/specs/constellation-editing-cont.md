# Specs

## Constellation Editing, Continued

Continued from `constellation-editing.md`

The goal of this feature is to allow users to modify constellations for playlists, and give them shortcuts to make bulk modifications.

Constellations are graphs -- comprised of nodes and edges -- where each node is an instance of a track in a music playlist, and an edge is a 'connection' to another track. Edges are directional, and effectively describe song play 'queues'; for example, playing linearly through a playlist would be represented by a linear constellation with no cycles, each node having one edge where it is the 'destination' and one edge where it is the 'source; whereas a constellation with a node with multiple edges where it is a 'source' would represent a playthrough with multiple possible options for the 'next track' from that original track's node.
Nodes may not have any edges -- that is valid.
A 'provider' is a service like Spotify, Bandcamp, Soundcloud, etc.

This feature should implement the following:

### Backend, API

- The backend should have the following endpoints
  - POST api/constellations/[constellationId]/edges/reset
    - the request should have a single 'provider' field (Provider enum value)
    - this request should remove all existing edges from the constellation and create new edges made from the playlist that the constellation is associated with. The functions `getSpotifyPlaylistConstellation`, `spotifyPlaylistToConstellation`, `getSpotifyPlaylistConstellation` could be helpful. The GET implementation for `routes/api/constellations/[constellationId] ` already uses them, so follow that GET impl as an example
    - the response should have the following codes
      - 200 if successful
      - 400 if the payload is malformed
      - 404 if the constellation is not found
  - DELETE api/constellations/[constellationId]/edges/[edgeId] - remove an edge from a constellation
    - this should replace `DELETE api/constellations/[constellationId]/edges` that takes a request body
    - this request has no body, because edgeId has been moved to to the query params
    - the response should have the following codes
      - 200 if successful
      - 400 if the payload is malformed
      - 404 if the constellation or constellation edge is not found (at all, or on given constellation)

Edges are not editable, should unique per source id, target id, and constellation; and should be deleted if their corresponding stars are deleted.
Edges can be read by the existing GET api/constellations/[constellationId] request.

### Frontend, UI

- Create a 'Constellation Edit Panel' component
  - The panel should have the following props: 'providers' (type Provider[]), 'onConstellationEdgeModeChange' (type (mode: ConstellationEdgeMode) => void), and 'edgeMode' (type ConstellationEdgeMode)
  - The panel should contain a button group at the top with several horizontal buttons; labeled 'Constellation' and 'Provider',
  - Clicking the 'Constellation; button in the group should call onConstellationEdgeModeChange with the mode argument 'ConstellationEdgeMode.CONSTELLATION' -- and so forth.
- Add this edit panel to the routes/constellations/constellations/[constellationId] page. It should be fixed in the upper right corner, hovering over the canvas. The 'constellationEdgeMode' should be a state variable on this page, passed into the panel component (along with callback)
