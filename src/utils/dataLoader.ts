/**
 * Data loading utilities for Graph-Counselor
 * Handles loading graph.json and data.json files from dataset directories
 */

import * as fs from 'fs';
import * as path from 'path';
import { 
  DatasetName, 
  GraphData, 
  QuestionAnswer, 
  NodeTextKeys 
} from '../types/index.js';

export interface DataLoaderResult {
  graphData: GraphData;
  questions: QuestionAnswer[];
  nodeTextKeys: NodeTextKeys;
  dataset: DatasetName;
}

export interface DatasetMapping {
  nodeTextKeys: NodeTextKeys;
  description: string;
  version: string;
}

export class DataLoader {
  private basePath: string;

  constructor(basePath: string = '../data/processed_data') {
    this.basePath = basePath;
  }

  /**
   * Load mapping configuration from mapping.json file
   */
  private loadMapping(datasetPath: string): NodeTextKeys {
    const mappingPath = path.join(datasetPath, 'mapping.json');
    
    if (fs.existsSync(mappingPath)) {
      try {
        const mappingContent = fs.readFileSync(mappingPath, 'utf-8');
        const mapping: DatasetMapping = JSON.parse(mappingContent);
        console.log(`Loaded mapping for dataset: ${mapping.description}`);
        return mapping.nodeTextKeys;
      } catch (error) {
        console.warn(`Failed to parse mapping.json at ${mappingPath}:`, error);
      }
    }
    
    // Return default fallback mapping
    console.warn(`No mapping.json found at ${mappingPath}, using default mapping`);
    return {
      'paper': 'title',
      'author': 'name',
      'venue': 'name'
    };
  }

  /**
   * Load data for a specific dataset
   */
  async loadDataset(dataset: DatasetName, subdataset?: string): Promise<DataLoaderResult> {
    // Determine dataset path
    let datasetPath = path.join(this.basePath, dataset);
    
    // Handle maple subdatasets
    if (dataset === 'maple' && subdataset) {
      datasetPath = path.join(datasetPath, subdataset);
    }

    // Load mapping configuration from the dataset directory
    const nodeTextKeys = this.loadMapping(datasetPath);

    // Load questions
    const questions = await this.loadQuestions(datasetPath);

    // Try to load graph data
    let graphData: GraphData;
    try {
      graphData = await this.loadGraphData(datasetPath);
    } catch (error) {
      console.warn(`No graph.json found for ${dataset}, generating synthetic graph...`);
      graphData = this.generateSyntheticGraph(questions, nodeTextKeys);
    }

    return {
      graphData,
      questions,
      nodeTextKeys,
      dataset
    };
  }

  /**
   * Load questions from data.json
   */
  private async loadQuestions(datasetPath: string): Promise<QuestionAnswer[]> {
    const dataPath = path.join(datasetPath, 'data.json');
    
    if (!fs.existsSync(dataPath)) {
      throw new Error(`Data file not found: ${dataPath}`);
    }

    const questions: QuestionAnswer[] = [];
    const fileContent = fs.readFileSync(dataPath, 'utf-8');
    
    // Parse JSONL format (one JSON object per line)
    const lines = fileContent.split('\n').filter(line => line.trim());
    
    for (const line of lines) {
      try {
        const item = JSON.parse(line);
        questions.push({
          qid: item.qid,
          question: item.question,
          answer: item.answer
        });
      } catch (error) {
        console.warn(`Failed to parse line: ${line}`);
      }
    }

    return questions;
  }

  /**
   * Load graph data from graph.json
   */
  private async loadGraphData(datasetPath: string): Promise<GraphData> {
    const graphPath = path.join(datasetPath, 'graph.json');
    
    if (!fs.existsSync(graphPath)) {
      throw new Error(`Graph file not found: ${graphPath}`);
    }

    const fileContent = fs.readFileSync(graphPath, 'utf-8');
    return JSON.parse(fileContent) as GraphData;
  }

  /**
   * Generate synthetic graph data based on questions
   * This creates a mock graph structure for testing when graph.json is not available
   */
  private generateSyntheticGraph(questions: QuestionAnswer[], nodeTextKeys: NodeTextKeys): GraphData {
    const graphData: GraphData = {};
    const entityCounter: Record<string, number> = {};

    // Initialize node types
    Object.keys(nodeTextKeys).forEach(nodeType => {
      graphData[nodeType] = {};
      entityCounter[nodeType] = 0;
    });

    // Extract entities from questions and create nodes
    for (const qa of questions) {
      this.extractEntitiesFromQuestion(qa, graphData, nodeTextKeys, entityCounter);
    }

    // Add synthetic relationships between nodes
    this.addSyntheticRelationships(graphData, nodeTextKeys);

    console.log(`Generated synthetic graph with ${Object.keys(graphData).length} node types`);
    Object.keys(graphData).forEach(nodeType => {
      console.log(`  ${nodeType}: ${Object.keys(graphData[nodeType]).length} nodes`);
    });

    return graphData;
  }

  /**
   * Extract entities from question text and create graph nodes
   */
  private extractEntitiesFromQuestion(
    qa: QuestionAnswer, 
    graphData: GraphData, 
    nodeTextKeys: NodeTextKeys,
    entityCounter: Record<string, number>
  ): void {
    const question = qa.question.toLowerCase();
    const answer = qa.answer;

    // Simple entity extraction based on question patterns
    if (question.includes('paper') || question.includes('article')) {
      const paperTitle = this.extractPaperTitle(qa.question);
      if (paperTitle && 'paper' in graphData) {
        const nodeId = `paper_${entityCounter['paper']++}`;
        graphData['paper'][nodeId] = {
          title: paperTitle,
          year: this.extractYear(qa.question) || 2023,
          abstract: `Abstract for ${paperTitle}`,
          features: {
            title: paperTitle,
            year: this.extractYear(qa.question) || 2023,
            abstract: `Abstract for ${paperTitle}`
          },
          neighbors: {}
        };
      }
    }

    if (question.includes('author') || question.includes('researcher')) {
      const authorName = this.extractAuthorName(qa.question);
      if (authorName && 'author' in graphData) {
        const nodeId = `author_${entityCounter['author']++}`;
        graphData['author'][nodeId] = {
          name: authorName,
          affiliation: 'University',
          features: {
            name: authorName,
            affiliation: 'University'
          },
          neighbors: {}
        };
      }
    }

    // Amazon dataset specific logic
    if (question.includes('brand') && 'item' in graphData && 'brand' in graphData) {
      // Extract product name from brand questions
      const productName = this.extractProductName(qa.question);
      if (productName) {
        // Create item node
        const itemId = `item_${entityCounter['item']++}`;
        graphData['item'][itemId] = {
          title: productName,
          features: {
            title: productName
          },
          neighbors: {}
        };

        // Create brand node  
        const brandId = `brand_${entityCounter['brand']++}`;
        graphData['brand'][brandId] = {
          name: answer,
          features: {
            name: answer
          },
          neighbors: {}
        };

        // Connect item to brand
        if (!graphData['item'][itemId].neighbors) {
          graphData['item'][itemId].neighbors = {};
        }
        if (!graphData['item'][itemId].neighbors['brand']) {
          graphData['item'][itemId].neighbors['brand'] = [];
        }
        graphData['item'][itemId].neighbors['brand'].push(brandId);
      }
    }

    // Handle other entity types based on dataset
    Object.keys(nodeTextKeys).forEach(nodeType => {
      if (nodeType !== 'paper' && nodeType !== 'author' && nodeType !== 'item' && nodeType !== 'brand' && question.includes(nodeType.toLowerCase()) && nodeType in graphData && nodeType in entityCounter) {
        const nodeId = `${nodeType}_${entityCounter[nodeType]++}`;
        const textKey = nodeTextKeys[nodeType];
        if (graphData[nodeType] && textKey) {
          graphData[nodeType][nodeId] = {
            [textKey]: answer,
            features: {
              [textKey]: answer
            },
            neighbors: {}
          };
        }
      }
    });

    // For datasets without clear patterns, create a few generic nodes (but skip if already handled above)
    if (!question.includes('paper') && !question.includes('author') && !question.includes('brand')) {
      // Find the most common node type and create a generic entry
      const nodeTypes = Object.keys(nodeTextKeys);
      if (nodeTypes.length > 0) {
        const nodeType = nodeTypes[Math.floor(Math.random() * nodeTypes.length)];
        if (nodeType in graphData && nodeType in entityCounter) {
          const nodeId = `${nodeType}_${entityCounter[nodeType]++}`;
          const textKey = nodeTextKeys[nodeType];
          if (graphData[nodeType] && textKey) {
            graphData[nodeType][nodeId] = {
              [textKey]: answer.substring(0, 100), // Truncate long answers
              features: {
                [textKey]: answer.substring(0, 100)
              },
              neighbors: {}
            };
          }
        }
      }
    }
  }

  /**
   * Extract paper title from question
   */
  private extractPaperTitle(question: string): string | null {
    // Look for patterns like "paper [title]" or quoted titles
    const patterns = [
      /paper\s+["""]([^"""]+)["""]/i,
      /paper\s+([A-Z][^?]*?)(?:\s+(?:published|by|in|have))/i,
      /["""]([^"""]+)["""].*(?:paper|article)/i
    ];

    for (const pattern of patterns) {
      const match = question.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }

    return null;
  }

  /**
   * Extract author name from question
   */
  private extractAuthorName(question: string): string | null {
    const patterns = [
      /author\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i,
      /(?:Dr\.|Professor)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i
    ];

    for (const pattern of patterns) {
      const match = question.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }

    return null;
  }

  /**
   * Extract year from question
   */
  private extractYear(question: string): number | null {
    const yearMatch = question.match(/\b(19|20)\d{2}\b/);
    return yearMatch ? parseInt(yearMatch[0]) : null;
  }

  /**
   * Extract product name from amazon brand questions
   */
  private extractProductName(question: string): string | null {
    // Pattern for "brand of [product name]"
    const patterns = [
      /brand\s+of\s+(.+?)(?:\?|$)/i,
      /brand\s+of\s+the\s+(.+?)(?:\?|$)/i,
      /specify\s+the\s+brand\s+of\s+(.+?)(?:\?|$)/i
    ];

    for (const pattern of patterns) {
      const match = question.match(pattern);
      if (match && match[1]) {
        // Clean up the product name
        let productName = match[1].trim();
        // Remove trailing punctuation
        productName = productName.replace(/[.,;!?]$/, '');
        return productName;
      }
    }

    return null;
  }

  /**
   * Add synthetic relationships between nodes
   */
  private addSyntheticRelationships(graphData: GraphData, nodeTextKeys: NodeTextKeys): void {
    const nodeTypes = Object.keys(graphData);
    
    // Add author-paper relationships
    if (graphData['paper'] && graphData['author']) {
      const paperIds = Object.keys(graphData['paper']);
      const authorIds = Object.keys(graphData['author']);
      
      paperIds.forEach((paperId, index) => {
        const authorId = authorIds[index % authorIds.length];
        if (authorId) {
          // Add paper->author relationship
          if (!graphData['paper'][paperId].neighbors) {
            graphData['paper'][paperId].neighbors = {};
          }
          if (!graphData['paper'][paperId].neighbors['author']) {
            graphData['paper'][paperId].neighbors['author'] = [];
          }
          graphData['paper'][paperId].neighbors['author'].push(authorId);
          
          // Add author->paper relationship
          if (!graphData['author'][authorId].neighbors) {
            graphData['author'][authorId].neighbors = {};
          }
          if (!graphData['author'][authorId].neighbors['paper']) {
            graphData['author'][authorId].neighbors['paper'] = [];
          }
          graphData['author'][authorId].neighbors['paper'].push(paperId);
        }
      });
    }

    // Add other relationships based on node types
    nodeTypes.forEach(nodeType => {
      Object.keys(graphData[nodeType]).forEach(nodeId => {
        if (!graphData[nodeType][nodeId].neighbors) {
          graphData[nodeType][nodeId].neighbors = {};
        }
      });
    });
  }

  /**
   * Get list of available datasets by scanning the data directory
   */
  getAvailableDatasets(): DatasetName[] {
    const datasets: DatasetName[] = [];
    try {
      const entries = fs.readdirSync(this.basePath, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory()) {
          const dataPath = path.join(this.basePath, entry.name, 'data.json');
          if (fs.existsSync(dataPath)) {
            datasets.push(entry.name as DatasetName);
          }
        }
      }
    } catch (error) {
      console.warn('Error scanning dataset directory:', error);
    }
    return datasets;
  }

  /**
   * Check if a dataset exists
   */
  async datasetExists(dataset: DatasetName, subdataset?: string): Promise<boolean> {
    let datasetPath = path.join(this.basePath, dataset);
    if (dataset === 'maple' && subdataset) {
      datasetPath = path.join(datasetPath, subdataset);
    }

    const dataPath = path.join(datasetPath, 'data.json');
    return fs.existsSync(dataPath);
  }

  /**
   * Get maple subdatasets
   */
  async getMapleSubdatasets(): Promise<string[]> {
    const maplePath = path.join(this.basePath, 'maple');
    
    if (!fs.existsSync(maplePath)) {
      return [];
    }

    const subdatasets: string[] = [];
    const items = fs.readdirSync(maplePath, { withFileTypes: true });
    
    for (const item of items) {
      if (item.isDirectory()) {
        const dataPath = path.join(maplePath, item.name, 'data.json');
        if (fs.existsSync(dataPath)) {
          subdatasets.push(item.name);
        }
      }
    }

    return subdatasets;
  }
}