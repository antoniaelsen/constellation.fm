import type { Edge, Star } from '$lib/shared/types/constellations';

class GraphTraversal {
	isCyclic: boolean;
	sequence: string[]; // edge ids
	startNodeId: string;
	_currentNodeId: string;
	_nodeIds: Set<string>;
	_edgeIds: Set<string>;

	constructor(startNodeId: string) {
		this.isCyclic = false;
		this.sequence = [];
		this.startNodeId = startNodeId;

		this._currentNodeId = startNodeId;
		this._nodeIds = new Set([startNodeId]);
		this._edgeIds = new Set();
	}

	addEdge(edge: Edge, markCyclic = false) {
		if (edge.sourceId !== this._currentNodeId) {
			throw new Error(
				`Edge ${edge.id} doesn't connect to current traversal end ${this._currentNodeId}`
			);
		}

		this.sequence.push(edge.id);
		this._currentNodeId = edge.targetId;
		this._nodeIds.add(edge.targetId);
		this._edgeIds.add(edge.id);
		if (markCyclic) {
			this.isCyclic = true;
		}
		return this;
	}

	clone() {
		const clone = new GraphTraversal(this.startNodeId);
		clone.sequence = [...this.sequence];
		clone._currentNodeId = this._currentNodeId;
		clone._nodeIds = new Set(this._nodeIds);
		clone._edgeIds = new Set(this._edgeIds);
		return clone;
	}

	containsEdge(edgeId: string) {
		return this._edgeIds.has(edgeId);
	}

	containsNode(nodeId: string) {
		return this._nodeIds.has(nodeId);
	}

	hash() {
		return this.sequence.join(',');
	}
}

export class TraversalSet {
	traversals: Map<string, GraphTraversal>;

	constructor() {
		this.traversals = new Map();
	}

	add(traversal: GraphTraversal) {
		const hash = traversal.hash();
		this.traversals.set(hash, traversal);
	}

	has(traversal: GraphTraversal) {
		const hash = traversal.hash();
		return this.traversals.has(hash);
	}

	remove(traversal: GraphTraversal) {
		const hash = traversal.hash();
		return this.traversals.delete(hash);
	}

	findTraversalsWithNode(nodeId: string) {
		return Array.from(this.traversals.values()).filter((t) => t.containsNode(nodeId));
	}

	findTraversalsUsingEdge(edgeId: string) {
		return Array.from(this.traversals.values()).filter((t) => t.containsEdge(edgeId));
	}
}

export const generateAllTraversals = (
	graph: { nodes: Star[]; edges: Edge[] },
	options: { maxTraversals?: number; pruneIdenticalPaths?: boolean } = {}
) => {
	const { maxTraversals = 100, pruneIdenticalPaths = true } = options;

	const adjacencyList = new Map();

	for (const node of graph.nodes) {
		adjacencyList.set(node.id, []);
	}

	for (const edge of graph.edges) {
		if (adjacencyList.has(edge.sourceId)) {
			adjacencyList.get(edge.sourceId).push(edge);
		}
	}

	const allTraversals = [];
	const seenPaths = pruneIdenticalPaths ? new Set<string>() : null;

	for (const startNode of graph.nodes) {
		if (allTraversals.length >= maxTraversals) break;

		const startTraversals = dfsTraversals(
			startNode.id,
			adjacencyList,
			maxTraversals - allTraversals.length,
			pruneIdenticalPaths ? seenPaths : null
		);

		allTraversals.push(...startTraversals);
	}

	return allTraversals;
};

const dfsTraversals = (
	startNodeId: string,
	adjacencyList: Map<string, Edge[]>,
	maxCount: number,
	seenPaths: Set<string> | null
) => {
	const traversals: GraphTraversal[] = [];

	const stack = [
		{
			traversal: new GraphTraversal(startNodeId),
			visitedNodes: new Set([startNodeId])
		}
	];

	while (stack.length > 0 && traversals.length < maxCount) {
		const popped = stack.pop();
		if (!popped) {
			break;
		}
		const { traversal, visitedNodes } = popped;
		const currentNode = traversal._currentNodeId;
		const outgoingEdges = adjacencyList.get(currentNode) || [];

		if (outgoingEdges.length === 0) {
			addTraversalIfUnique(traversal, traversals, seenPaths);
			continue;
		}

		for (let i = 0; i < outgoingEdges.length; i++) {
			const edge = outgoingEdges[i];
			const targetNode = edge.targetId;

			if (visitedNodes.has(targetNode)) {
				const cyclicTraversal = i === 0 ? traversal : traversal.clone();
				cyclicTraversal.addEdge(edge, true);
				addTraversalIfUnique(cyclicTraversal, traversals, seenPaths);
				continue;
			}

			const uTraversal = i === 0 ? traversal : traversal.clone();
			const uVisitedNodes = i === 0 ? visitedNodes : new Set(visitedNodes);

			uTraversal.addEdge(edge);
			uVisitedNodes.add(targetNode);

			stack.push({
				traversal: uTraversal,
				visitedNodes: uVisitedNodes
			});
		}
	}

	return traversals;
};

const addTraversalIfUnique = (
	traversal: GraphTraversal,
	traversals: GraphTraversal[],
	seenPaths: Set<string> | null
) => {
	if (seenPaths && seenPaths.size > 0) {
		const hash = traversal.hash();
		if (seenPaths.has(hash)) {
			return;
		}
		seenPaths.add(hash);
	}

	traversals.push(traversal);
};
