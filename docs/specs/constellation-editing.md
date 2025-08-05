# Specs

## Constellation Editing

The goal of this feature is to allow users to modify constellations for playlists.

Constellations are graphs -- comprised of nodes and edges -- where each node is an instance of a track in the playlist, and an edge is a 'connection' to another track. Edges are directional, and effectively describe song play 'queues'; for example, playing linearly through a playlist would be represented by a linear constellation with no cycles, each node having one edge where it is the 'destination' and one edge where it is the 'source; whereas a constellation with a node with multiple edges where it is a 'source' would represent a playthrough with multiple possible options for the 'next track' from that original track's node.

Nodes may not have any edges -- that is valid.

This feature should conform to the following specs:

### Backend, API

Edges are represented with the following fields

- The backend should have the following endpoints
  - POST api/constellations/[constellation_id]/edges - add an edge to a constellation
    - the request should contain <sourceId> and <targetId> fields corresponding to IDs of stars in that constellation
    - the response should have the following codes
      - 200 if successful
      - 400 if the payload is malformed
      - 404 if the constellation is not found, or edge source or target stars are not found
      - 409 if an edge with that source and target id already exists
  - DELETE api/constellations/[constellation_id]/edges - remove an edge from a constellation
    - the request should contain the id of the edge to delete
    - the response should have the following codes
      - 200 if successful
      - 400 if the payload is malformed
      - 404 if the constellation or constellation edge is not found (at all, or on given constellation)

Edges are not editable, should unique per source id, target id, and constellation; and should be deleted if their corresponding stars are deleted.
Edges can be read by the existing GET api/constellations/[constellation_id] request.

### Frontend, UI

The frontend UI should allow users to easily add or remove edges in a constellation.

The user should be able to add an edge between two stars by shift clicking first the source star, and then the target star, then hitting 'enter'.

- While shift clicked, the star should get the 'selected' styling (and 'isSelected' prop). This includes a green outline of thickness 0.33.
- If a third star is selected, the first star becomes deselected (and the second star is considered the 'source', and the third star is considered the 'target', for the purposes of edge creation).
- If a selected star is shift-clicked, it is de-selected.
- If the user attempts to create an edge that exists already (of the same source and target ids), nothing happens, and the stars are deselected
- When hovering over an edge, if hovered for more than 0.5sec, a HTML (threlte extras) button should appear. Clicking on the button should remove the edge.
- The constellation component should take 'onEdgeRemove, onEdgeAdd` callbacks, and the constellations/[constellationId] +page component shoud make the actual API requests via svelte-query mutations.
- These fetch and svelte-query mutations should be defined in `lib/client/api`.
- On edge add/remove mutation, if the request was successful, the cached constellation should be optimistically updated (without invalidating the constellation cache).

Update the Constellation story to mock this behavior as well, with mock implementations of those prop callbacks (without API requests).
