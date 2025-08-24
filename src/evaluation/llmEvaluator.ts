/**
 * LLM-based evaluation utilities
 */

import { LLMEvaluationResult } from './types.js';
import { ModelManager, ModelManagerConfig } from '../models/modelManager.js';
import { ModelProvider } from '../types/index.js';
import { ProviderChecker } from '../utils/providerChecker.js';

export class LLMEvaluator {
  private modelManager: ModelManager;
  private evalModel: string;
  
  constructor(evalModel: string = 'gpt-4', baseUrl?: string, apiKey?: string) {
    this.evalModel = evalModel;
    
    // Determine provider based on baseUrl and model name
    let provider: ModelProvider = 'openai'; // default
    
    if (baseUrl && baseUrl.includes('localhost:1234')) {
      provider = 'lmstudio';
    } else if (evalModel.includes('mock') || (!baseUrl && !apiKey)) {
      provider = 'mock';
    }
    
    const config: ModelManagerConfig = {
      provider,
      model: evalModel,
      apiKey,
      baseUrl,
      temperature: 0.01,
      maxTokens: 100 // Increase for evaluation responses
    };
    
    this.modelManager = new ModelManager(config);
  }
  
  /**
   * Evaluate predictions using LLM judgment
   */
  async evaluateWithLLM(
    predictions: string[], 
    references: string[], 
    questions: string[],
    batchSize: number = 10,
    maxRetries: number = 3
  ): Promise<LLMEvaluationResult> {
    if (predictions.length !== references.length || predictions.length !== questions.length) {
      throw new Error('All arrays must have the same length');
    }
    
    const evalPrompt = this.createEvalPrompt();
    const results: number[] = [];
    let failed = 0;
    
    console.log(`🔍 Starting LLM evaluation with ${this.evalModel}...`);
    console.log(`   Evaluating ${predictions.length} predictions in batches of ${batchSize}`);
    
    // Process in batches to avoid rate limits
    for (let i = 0; i < predictions.length; i += batchSize) {
      const batch = Math.min(batchSize, predictions.length - i);
      console.log(`   Processing batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(predictions.length / batchSize)} (${batch} items)`);
      
      const batchPromises = [];
      for (let j = 0; j < batch; j++) {
        const idx = i + j;
        batchPromises.push(
          this.evaluateSingle(
            predictions[idx], 
            references[idx], 
            questions[idx], 
            evalPrompt,
            maxRetries
          )
        );
      }
      
      const batchResults = await Promise.all(batchPromises);
      for (const result of batchResults) {
        if (result !== null) {
          results.push(result);
        } else {
          results.push(0);
          failed++;
        }
      }
      
      // Add small delay between batches to respect rate limits
      if (i + batchSize < predictions.length) {
        await this.delay(1000);
      }
    }
    
    const score = results.length > 0 ? results.reduce((a, b) => a + b, 0) / results.length : 0;
    
    console.log(`   ✅ LLM evaluation complete: ${score.toFixed(3)} (${failed} failed)`);
    
    return {
      score,
      individual_scores: results,
      failed_evaluations: failed,
      total_evaluations: predictions.length
    };
  }
  
  /**
   * Evaluate a single prediction-reference pair
   */
  private async evaluateSingle(
    prediction: string,
    reference: string,
    question: string,
    evalPrompt: string,
    maxRetries: number
  ): Promise<number | null> {
    const prompt = evalPrompt
      .replace('{question}', question)
      .replace('{prediction}', prediction || '')
      .replace('{reference}', reference);
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const response = await this.modelManager.generateResponse(prompt, {
          temperature: 0.01,
          maxTokens: 10
        });
        
        const judgment = response.content.trim().toLowerCase();
        
        // Parse the response
        if (judgment.includes('yes')) {
          return 1;
        } else if (judgment.includes('no')) {
          return 0;
        } else {
          console.warn(`   ⚠️ Unexpected LLM response: "${response.content}", retrying...`);
          if (attempt === maxRetries - 1) {
            return null;
          }
        }
      } catch (error) {
        console.warn(`   ⚠️ LLM evaluation error (attempt ${attempt + 1}/${maxRetries}):`, error);
        if (attempt === maxRetries - 1) {
          return null;
        }
        await this.delay(1000 * (attempt + 1)); // Exponential backoff
      }
    }
    
    return null;
  }
  
  /**
   * Create evaluation prompt
   */
  private createEvalPrompt(): string {
    return `Question: {question}

Model prediction: {prediction}

Ground truth: {reference}

Please help me judge if the model prediction is correct or not given the question and ground truth answer. Please use one word (Yes or No) to answer. Do not explain.`;
  }
  
  /**
   * Utility delay function
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}