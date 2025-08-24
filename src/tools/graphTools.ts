/**
 * Core graph operations - TypeScript port of graph_funcs.py
 */

import { GraphData, GraphAction, NodeTextKeys, DatasetName } from '../types/index.js';

export class GraphTools {
  private graph: GraphData | null = null;
  private dataset: DatasetName | null = null;
  private nodeTextKeys: NodeTextKeys | null = null;

  constructor(graph?: GraphData, nodeTextKeys?: NodeTextKeys, dataset?: DatasetName) {
    if (graph && nodeTextKeys) {
      this.loadGraph(graph, nodeTextKeys, dataset);
    }
  }

  /**
   * Load graph data
   */
  loadGraph(graph: GraphData, nodeTextKeys: NodeTextKeys, dataset?: DatasetName): void {
    this.graph = graph;
    this.nodeTextKeys = nodeTextKeys;
    if (dataset) {
      this.dataset = dataset;
    }
  }

  /**
   * Get neighbors of a node with specific relation type
   */
  getNeighbors(nodeId: string, relationType: string): string[] {
    if (!this.graph) {
      throw new Error('Graph not loaded');
    }

    // Find the node across all node types
    const node = this.findNode(nodeId);
    if (!node) {
      throw new Error(`Node ${nodeId} not found in graph`);
    }

    const neighbors = node[relationType];
    if (!neighbors) {
      return [];
    }

    // Handle both single values and arrays
    if (Array.isArray(neighbors)) {
      return neighbors;
    } else {
      return [neighbors];
    }
  }

  /**
   * Get degree (count of neighbors) for a specific relation type
   */
  getDegree(nodeId: string, relationType: string): number {
    const neighbors = this.getNeighbors(nodeId, relationType);
    return neighbors.length;
  }

  /**
   * Get feature value(s) for a node
   */
  getFeature(nodeId: string, featureName: string): any {
    if (!this.graph) {
      throw new Error('Graph not loaded');
    }

    const node = this.findNode(nodeId);
    if (!node) {
      throw new Error(`Node ${nodeId} not found in graph`);
    }

    const feature = node[featureName];
    if (feature === undefined) {
      throw new Error(`Feature ${featureName} not found for node ${nodeId}`);
    }

    return feature;
  }

  /**
   * Get multiple features for multiple nodes (compound operation)
   */
  getFeatures(nodeIds: string[], featureName: string): any[] {
    return nodeIds.map(nodeId => this.getFeature(nodeId, featureName));
  }

  /**
   * Find a node by ID across all node types
   */
  private findNode(nodeId: string): any | null {
    if (!this.graph) {
      return null;
    }

    for (const nodeType in this.graph) {
      if (this.graph[nodeType][nodeId]) {
        return this.graph[nodeType][nodeId];
      }
    }
    return null;
  }

  /**
   * Get node type for a given node ID
   */
  getNodeType(nodeId: string): string | null {
    if (!this.graph) {
      return null;
    }

    for (const nodeType in this.graph) {
      if (this.graph[nodeType][nodeId]) {
        return nodeType;
      }
    }
    return null;
  }

  /**
   * Get text representation of a node (for search/retrieval)
   */
  getNodeText(nodeId: string): string {
    if (!this.nodeTextKeys) {
      throw new Error('Node text keys not loaded');
    }

    const nodeType = this.getNodeType(nodeId);
    if (!nodeType) {
      throw new Error(`Node ${nodeId} not found in graph`);
    }

    const textKey = this.nodeTextKeys[nodeType];
    if (!textKey) {
      throw new Error(`No text key defined for node type ${nodeType}`);
    }

    const feature = this.getFeature(nodeId, textKey);
    if (typeof feature === 'string') {
      return feature;
    } else {
      return String(feature);
    }
  }

  /**
   * Get all nodes of a specific type
   */
  getNodesByType(nodeType: string): string[] {
    if (!this.graph) {
      return [];
    }

    const nodes = this.graph[nodeType];
    if (!nodes) {
      return [];
    }
    return Object.keys(nodes);
  }

  /**
   * Get all node IDs in the graph
   */
  getAllNodeIds(): string[] {
    if (!this.graph) {
      return [];
    }

    const allIds: string[] = [];
    for (const nodeType in this.graph) {
      allIds.push(...Object.keys(this.graph[nodeType]));
    }
    return allIds;
  }

  /**
   * Check if a node exists in the graph
   */
  hasNode(nodeId: string): boolean {
    return this.findNode(nodeId) !== null;
  }

  /**
   * Get statistics about the graph
   */
  getGraphStats(): Record<string, any> {
    const stats: Record<string, any> = {
      totalNodes: 0,
      nodeTypes: {},
      totalRelations: 0
    };

    for (const nodeType in this.graph) {
      const nodeCount = Object.keys(this.graph[nodeType]).length;
      stats.nodeTypes[nodeType] = nodeCount;
      stats.totalNodes += nodeCount;

      // Count relations for this node type
      for (const nodeId in this.graph[nodeType]) {
        const node = this.graph[nodeType][nodeId];
        for (const key in node) {
          if (Array.isArray(node[key])) {
            stats.totalRelations += node[key].length;
          } else if (typeof node[key] === 'string' && this.nodeTextKeys && key !== this.nodeTextKeys[nodeType]) {
            stats.totalRelations += 1;
          }
        }
      }
    }

    return stats;
  }
}