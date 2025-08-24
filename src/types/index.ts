/**
 * Core type definitions for the Graph-Counselor system
 */

// Dataset types
export type DatasetName = 'maple' | 'amazon' | 'biomedical' | 'dblp' | 'goodreads' | 'legal' | 'test';

// Graph structure types
export interface GraphData {
  [nodeType: string]: {
    [nodeId: string]: {
      [feature: string]: any;
    };
  };
}

export interface QuestionAnswer {
  qid: string;
  question: string;
  answer: string;
}

// Node text mappings for different datasets
export interface NodeTextKeys {
  [nodeType: string]: string;
}

// Graph tool action types
export type GraphAction = 
  | { type: 'Retrieve'; args: [string] }
  | { type: 'Feature'; args: [string, string] }
  | { type: 'Neighbor'; args: [string, string] }
  | { type: 'Degree'; args: [string, string] }
  | { type: 'Finish'; args: [string] };

// Agent reasoning step
export interface ReasoningStep {
  thought: string;
  action: GraphAction;
  observation: string;
}

// Agent configuration
export interface AgentConfig {
  model: string;
  temperature: number;
  maxTokens: number;
  maxSteps: number;
  maxReflections: number;
  reflexionStrategy: 'None' | 'Last_attempt' | 'Reflexion' | 'Last_attempt_and_Reflexion';
  compoundStrategy: 'None' | 'compound' | 'plan_compound' | 'plan';
  dataset: DatasetName;
}

// Model provider types
export type ModelProvider = 'openai' | 'vllm' | 'transformers' | 'ollama' | 'lmstudio' | 'mock';

export interface ModelConfig {
  provider: ModelProvider;
  model: string;
  endpoint?: string;
  apiKey?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
}

export interface ModelResponse {
  content: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  provider: ModelProvider;
  model: string;
  timestamp: string;
}

// Retrieval and embedding types
export interface EmbeddingResult {
  nodeId: string;
  score: number;
  text: string;
}

export interface RetrieverConfig {
  model: string;
  indexPath?: string;
  topK: number;
}

// Evaluation types
export interface EvaluationResult {
  qid: string;
  question: string;
  predicted: string;
  actual: string;
  correct: boolean;
  steps: number;
  reflections: number;
  reasoning: ReasoningStep[];
}

// Reflection types
export interface ReflectionInput {
  question: string;
  reasoning: ReasoningStep[];
  answer: string;
  isCorrect: boolean;
}

export interface ReflectionOutput {
  reflection: string;
  shouldContinue: boolean;
}

// Error types
export class GraphToolError extends Error {
  constructor(message: string, public action: GraphAction) {
    super(message);
    this.name = 'GraphToolError';
  }
}

export class ReasoningError extends Error {
  constructor(message: string, public step: number) {
    super(message);
    this.name = 'ReasoningError';
  }
}

// Configuration types
export interface ExperimentConfig {
  agent: AgentConfig;
  model: ModelConfig;
  retriever: RetrieverConfig;
  output: {
    logDir: string;
    saveSteps: boolean;
    saveReflections: boolean;
  };
}

// Additional types for reflection agent
export interface LLMConfig {
  model: string;
  apiKey?: string;
  baseUrl?: string;
  maxTokens?: number;
  temperature?: number;
}

export type ReflectionStrategy = 'Last_attempt' | 'Reflexion' | 'Last_attempt_and_Reflexion';

export interface ActionResult {
  success: boolean;
  answer: string;
  scratchpad: string;
  stepCount: number;
  reflections?: string[];
  roundNumber?: number;
}

// Graph query and execution types
export interface GraphQuery {
  question: string;
  context: string;
}

export interface GraphExecutionResult {
  success: boolean;
  answer: string;
  reasoning: string;
  actions: GraphAction[];
  metadata: {
    totalSteps: number;
    reflectionRounds?: number;
    dataset: DatasetName;
  };
}

// Reflection data type
export interface ReflectionData {
  reflections: string[];
  reflectionsStr: string;
  roundNumber: number;
}