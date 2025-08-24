/**
 * Graph node retriever using embeddings - TypeScript port of retriever.py
 */

import { EmbeddingResult, RetrieverConfig, DatasetName } from '../types/index.js';
import { GraphTools } from './graphTools.js';

// Note: @xenova/transformers would be imported here in a real implementation
// For now, we'll mock the interface
interface EmbeddingPipeline {
  (text: string | string[], options?: any): Promise<{ data: Float32Array; dims: number[] }>;
}

// Mock environment for transformers
const env = {
  allowLocalModels: false
};

// Mock pipeline function
async function pipeline(task: string, model: string, options?: any): Promise<EmbeddingPipeline> {
  // This would be the real pipeline in a complete implementation
  console.log(`Mock: Creating ${task} pipeline with model ${model}`);
  return async (text: string | string[], options?: any) => {
    // Mock embedding response
    const textArray = Array.isArray(text) ? text : [text];
    const dims = [textArray.length, 384]; // Common embedding dimension
    const data = new Float32Array(textArray.length * 384);
    // Fill with random values for demo
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() - 0.5;
    }
    return { data, dims };
  };
}

export class GraphRetriever {
  private graphTools: GraphTools;
  private config: RetrieverConfig;
  private embedder: any;
  private nodeEmbeddings: Map<string, number[]> = new Map();
  private isInitialized: boolean = false;

  constructor(graphTools: GraphTools, config: RetrieverConfig) {
    this.graphTools = graphTools;
    this.config = config;
  }

  /**
   * Initialize the embedder and compute node embeddings
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    console.log(`Initializing embedder with model: ${this.config.model}`);
    
    try {
      // Initialize the embedding pipeline
      this.embedder = await pipeline('feature-extraction', this.config.model, {
        quantized: false,
      });

      // Compute embeddings for all nodes
      await this.computeNodeEmbeddings();
      
      this.isInitialized = true;
      console.log(`Retriever initialized with ${this.nodeEmbeddings.size} node embeddings`);
    } catch (error) {
      console.error('Failed to initialize retriever:', error);
      throw error;
    }
  }

  /**
   * Compute embeddings for all nodes in the graph
   */
  private async computeNodeEmbeddings(): Promise<void> {
    const allNodeIds = this.graphTools.getAllNodeIds();
    console.log(`Computing embeddings for ${allNodeIds.length} nodes...`);

    // Process nodes in batches to avoid memory issues
    const batchSize = 100;
    for (let i = 0; i < allNodeIds.length; i += batchSize) {
      const batch = allNodeIds.slice(i, i + batchSize);
      const texts = batch.map(nodeId => {
        try {
          return this.graphTools.getNodeText(nodeId);
        } catch (error) {
          console.warn(`Failed to get text for node ${nodeId}:`, error);
          return nodeId; // fallback to node ID
        }
      });

      try {
        const embeddings = await this.embedder(texts, { pooling: 'mean', normalize: true });
        
        // Store embeddings
        for (let j = 0; j < batch.length; j++) {
          const nodeId = batch[j];
          const embedding = Array.from(embeddings.data.slice(j * embeddings.dims[1], (j + 1) * embeddings.dims[1])) as number[];
          this.nodeEmbeddings.set(nodeId, embedding);
        }
      } catch (error) {
        console.warn(`Failed to compute embeddings for batch ${i}-${i + batchSize}:`, error);
        // Store zero embeddings as fallback
        for (const nodeId of batch) {
          this.nodeEmbeddings.set(nodeId, new Array(384).fill(0)); // default dimension
        }
      }

      if ((i + batchSize) % 1000 === 0) {
        console.log(`Processed ${Math.min(i + batchSize, allNodeIds.length)}/${allNodeIds.length} nodes`);
      }
    }
  }

  /**
   * Retrieve most similar nodes to a query
   */
  async retrieve(query: string, topK?: number): Promise<EmbeddingResult[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    const k = topK || this.config.topK;
    
    try {
      // Get query embedding
      const queryEmbedding = await this.embedder(query, { pooling: 'mean', normalize: true });
      const queryVector = Array.from(queryEmbedding.data) as number[];

      // Compute similarities with all nodes
      const similarities: Array<{ nodeId: string; score: number; text: string }> = [];
      
      for (const [nodeId, nodeEmbedding] of this.nodeEmbeddings) {
        const similarity = this.cosineSimilarity(queryVector, nodeEmbedding);
        const text = this.graphTools.getNodeText(nodeId);
        similarities.push({ nodeId, score: similarity, text });
      }

      // Sort by similarity and return top-k
      similarities.sort((a, b) => b.score - a.score);
      return similarities.slice(0, k);
      
    } catch (error) {
      console.error('Failed to retrieve nodes:', error);
      throw error;
    }
  }

  /**
   * Find the best matching node for a query (returns single node ID)
   */
  async findBestMatch(query: string): Promise<string> {
    const results = await this.retrieve(query, 1);
    if (results.length === 0) {
      throw new Error(`No nodes found for query: ${query}`);
    }
    return results[0].nodeId;
  }

  /**
   * Compute cosine similarity between two vectors
   */
  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('Vectors must have the same length');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    normA = Math.sqrt(normA);
    normB = Math.sqrt(normB);

    if (normA === 0 || normB === 0) {
      return 0;
    }

    return dotProduct / (normA * normB);
  }

  /**
   * Save embeddings to disk (for caching)
   */
  async saveEmbeddings(filePath: string): Promise<void> {
    const data = {
      config: this.config,
      embeddings: Object.fromEntries(this.nodeEmbeddings)
    };
    
    // Note: In a real implementation, you'd use fs to save this
    console.log(`Would save embeddings to ${filePath}`);
  }

  /**
   * Load embeddings from disk
   */
  async loadEmbeddings(filePath: string): Promise<void> {
    // Note: In a real implementation, you'd use fs to load this
    console.log(`Would load embeddings from ${filePath}`);
  }

  /**
   * Get retriever statistics
   */
  getStats(): Record<string, any> {
    return {
      isInitialized: this.isInitialized,
      totalNodes: this.nodeEmbeddings.size,
      model: this.config.model,
      topK: this.config.topK
    };
  }
}