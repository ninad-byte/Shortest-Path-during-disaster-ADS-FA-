export class PriorityQueue {
  constructor() {
    this.elements = [];
  }

  enqueue(item, priority) {
    this.elements.push({ item, priority });
    this.elements.sort((a, b) => a.priority - b.priority);
  }

  dequeue() {
    return this.elements.shift().item;
  }

  isEmpty() {
    return this.elements.length === 0;
  }
}

export const findPath = (edgesList, startNode, endNode, mode = 'shortest') => {
  const adjacencyList = {};
  
  // Build adjacency list
  edgesList.forEach(edge => {
    // If the edge is blocked, skip it
    if (edge.blocked) return;

    if (!adjacencyList[edge.from]) adjacencyList[edge.from] = [];
    if (!adjacencyList[edge.to]) adjacencyList[edge.to] = [];

    // Mode dictates the weight: 'shortest' -> distance, 'safest' -> danger
    const weight = mode === 'safest' ? edge.danger : edge.distance;

    adjacencyList[edge.from].push({ node: edge.to, weight, originalEdge: edge });
    adjacencyList[edge.to].push({ node: edge.from, weight, originalEdge: edge });
  });

  const distances = {};
  const previous = {};
  const pq = new PriorityQueue();
  const edgesTaken = {};

  // Initialize
  for (let node in adjacencyList) {
    distances[node] = Infinity;
    previous[node] = null;
  }
  
  distances[startNode] = 0;
  pq.enqueue(startNode, 0);

  // Dijkstra loop
  while (!pq.isEmpty()) {
    let current = pq.dequeue();
    // Convert to number for strict comparison if nodes are integers
    current = parseInt(current, 10) || current;

    if (current === parseInt(endNode, 10) || current === endNode) {
      break; 
    }

    if (!adjacencyList[current]) continue;

    adjacencyList[current].forEach(neighbor => {
      const alt = distances[current] + neighbor.weight;
      if (alt < distances[neighbor.node]) {
        distances[neighbor.node] = alt;
        previous[neighbor.node] = current;
        edgesTaken[neighbor.node] = neighbor.originalEdge;
        pq.enqueue(neighbor.node, alt);
      }
    });
  }

  // Construct path
  const pathNodes = [];
  const pathEdges = [];
  let curr = parseInt(endNode, 10) || endNode;
  
  if (distances[curr] === Infinity) {
    return { path: [], edges: [], totalCost: Infinity, safetyCost: Infinity }; // No path
  }

  while (curr !== null) {
    pathNodes.unshift(curr);
    const prevNode = previous[curr];
    if (prevNode !== null) {
      pathEdges.unshift(edgesTaken[curr]);
    }
    curr = prevNode;
  }

  let totalCost = 0;
  let safetyCost = 0;
  pathEdges.forEach(edge => {
    totalCost += edge.distance;
    safetyCost += edge.danger;
  });

  return { path: pathNodes, edges: pathEdges, totalCost, safetyCost };
};

export class DisjointSet {
  constructor(nodes) {
    this.parent = {};
    this.rank = {};
    nodes.forEach(node => {
      this.parent[node.id] = node.id;
      this.rank[node.id] = 0;
    });
  }

  find(i) {
    if (this.parent[i] == i) return i;
    this.parent[i] = this.find(this.parent[i]);
    return this.parent[i];
  }

  union(i, j) {
    let rootI = this.find(i);
    let rootJ = this.find(j);
    if (rootI !== rootJ) {
      if (this.rank[rootI] < this.rank[rootJ]) {
        this.parent[rootI] = rootJ;
      } else if (this.rank[rootI] > this.rank[rootJ]) {
        this.parent[rootJ] = rootI;
      } else {
        this.parent[rootJ] = rootI;
        this.rank[rootI]++;
      }
      return true;
    }
    return false;
  }
}

export const kruskalMST = (edgesList, nodesList) => {
  const resultEdges = [];
  let totalCost = 0;
  
  const ds = new DisjointSet(nodesList);

  const sortedEdges = [...edgesList]
    .filter(e => !e.blocked)
    .sort((a, b) => a.distance - b.distance);

  sortedEdges.forEach(edge => {
    if (ds.union(edge.from, edge.to)) {
      resultEdges.push(edge);
      totalCost += edge.distance;
    }
  });

  return { edges: resultEdges, totalCost };
};

export const primMST = (edgesList, nodesList) => {
  if (!nodesList || nodesList.length === 0) return { edges: [], totalCost: 0 };
  
  const adjacencyList = {};
  edgesList.forEach(edge => {
    if (edge.blocked) return;
    if (!adjacencyList[edge.from]) adjacencyList[edge.from] = [];
    if (!adjacencyList[edge.to]) adjacencyList[edge.to] = [];
    
    adjacencyList[edge.from].push({ node: edge.to, weight: edge.distance, originalEdge: edge });
    adjacencyList[edge.to].push({ node: edge.from, weight: edge.distance, originalEdge: edge });
  });

  const startNode = nodesList[0].id;
  const visited = new Set();
  const pq = new PriorityQueue();
  const resultEdges = [];
  let totalCost = 0;

  const addEdges = (nodeId) => {
    visited.add(nodeId);
    if (adjacencyList[nodeId]) {
      adjacencyList[nodeId].forEach(neighbor => {
        if (!visited.has(neighbor.node)) {
          pq.enqueue({ to: neighbor.node, edge: neighbor.originalEdge, weight: neighbor.weight }, neighbor.weight);
        }
      });
    }
  };

  addEdges(startNode);

  while (!pq.isEmpty()) {
    const currentStep = pq.dequeue(); // Returns { to, edge, weight }
    
    if (!visited.has(currentStep.to)) {
      resultEdges.push(currentStep.edge);
      totalCost += currentStep.weight;
      addEdges(currentStep.to);
    }
  }

  return { edges: resultEdges, totalCost };
};
