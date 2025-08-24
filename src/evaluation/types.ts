/**
 * Types and interfaces for evaluation and metrics
 */

export interface EvaluationRecord {
  qid: string;
  question: string;
  model_answer: string | null;
  gt_answer: string;
  steps?: number;
  reflection_rounds?: number;
  agent_type?: string;
  dataset?: string;
  timestamp?: string;
}

export interface MetricResult {
  name: string;
  value: number;
  description: string;
}

export interface EvaluationReport {
  // Basic metrics
  total_questions: number;
  correct_answers: number;
  exact_match_score: number;
  
  // Language metrics
  bleu_score?: number;
  rouge1_score?: number;
  rouge2_score?: number;
  rougeL_score?: number;
  
  // LLM-based evaluation
  llm_eval_score?: number;
  llm_eval_model?: string;
  
  // Performance metrics
  avg_steps: number;
  avg_reflection_rounds: number;
  
  // Breakdown by categories
  accuracy_by_round?: { [round: string]: number };
  performance_by_dataset?: { [dataset: string]: MetricResult[] };
  
  // Detailed results
  detailed_results: EvaluationRecord[];
  
  // Metadata
  evaluation_timestamp: string;
  model_name: string;
  agent_type: string;
}

export interface EvaluationConfig {
  // Metrics to compute
  compute_exact_match: boolean;
  compute_bleu: boolean;
  compute_rouge: boolean;
  compute_llm_eval: boolean;
  
  // LLM evaluation settings
  llm_eval_model?: string;
  llm_eval_api_key?: string;
  llm_eval_base_url?: string;
  
  // Output settings
  output_file?: string;
  save_detailed_results: boolean;
  
  // Performance settings
  batch_size: number;
  max_retries: number;
}

export interface LanguageMetrics {
  bleu: number;
  rouge1: number;
  rouge2: number;
  rougeL: number;
  rougeLsum: number;
}

export interface LLMEvaluationResult {
  score: number;
  individual_scores: number[];
  failed_evaluations: number;
  total_evaluations: number;
}