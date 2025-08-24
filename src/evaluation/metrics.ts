/**
 * Core evaluation utilities - TypeScript port of eval_Llama.py and eval_Qwen.py
 */

import * as fs from 'fs';
import * as path from 'path';
import { EvaluationRecord, EvaluationReport, EvaluationConfig, MetricResult, LanguageMetrics, LLMEvaluationResult } from './types.js';

export class EvaluationMetrics {
  
  /**
   * Compute exact match accuracy
   */
  static computeExactMatch(predictions: string[], references: string[]): number {
    if (predictions.length !== references.length) {
      throw new Error('Predictions and references must have the same length');
    }
    
    let matches = 0;
    for (let i = 0; i < predictions.length; i++) {
      const pred = (predictions[i] || '').trim().toLowerCase();
      const ref = (references[i] || '').trim().toLowerCase();
      if (pred === ref) {
        matches++;
      }
    }
    
    return matches / predictions.length;
  }
  
  /**
   * Compute BLEU score (simplified implementation)
   * For full BLEU implementation, would need to use a proper library
   */
  static computeSimpleBLEU(predictions: string[], references: string[]): number {
    if (predictions.length !== references.length) {
      throw new Error('Predictions and references must have the same length');
    }
    
    let totalPrecision = 0;
    let validPairs = 0;
    
    for (let i = 0; i < predictions.length; i++) {
      const predTokens = this.tokenize(predictions[i] || '');
      const refTokens = this.tokenize(references[i] || '');
      
      if (predTokens.length === 0 && refTokens.length === 0) {
        totalPrecision += 1;
        validPairs++;
        continue;
      }
      
      if (predTokens.length === 0 || refTokens.length === 0) {
        validPairs++;
        continue;
      }
      
      const precision = this.computeNgramPrecision(predTokens, refTokens, 1);
      totalPrecision += precision;
      validPairs++;
    }
    
    return validPairs > 0 ? totalPrecision / validPairs : 0;
  }
  
  /**
   * Compute ROUGE-L score (simplified implementation)
   */
  static computeSimpleROUGE(predictions: string[], references: string[]): LanguageMetrics {
    if (predictions.length !== references.length) {
      throw new Error('Predictions and references must have the same length');
    }
    
    let rouge1Total = 0;
    let rouge2Total = 0;
    let rougeLTotal = 0;
    let validPairs = 0;
    
    for (let i = 0; i < predictions.length; i++) {
      const predTokens = this.tokenize(predictions[i] || '');
      const refTokens = this.tokenize(references[i] || '');
      
      if (predTokens.length === 0 && refTokens.length === 0) {
        rouge1Total += 1;
        rouge2Total += 1;
        rougeLTotal += 1;
        validPairs++;
        continue;
      }
      
      if (predTokens.length === 0 || refTokens.length === 0) {
        validPairs++;
        continue;
      }
      
      // ROUGE-1 (unigram overlap)
      rouge1Total += this.computeNgramRecall(predTokens, refTokens, 1);
      
      // ROUGE-2 (bigram overlap)
      rouge2Total += this.computeNgramRecall(predTokens, refTokens, 2);
      
      // ROUGE-L (longest common subsequence)
      rougeLTotal += this.computeLCS(predTokens, refTokens) / Math.max(predTokens.length, refTokens.length);
      
      validPairs++;
    }
    
    const count = validPairs || 1;
    return {
      bleu: this.computeSimpleBLEU(predictions, references),
      rouge1: rouge1Total / count,
      rouge2: rouge2Total / count,
      rougeL: rougeLTotal / count,
      rougeLsum: rougeLTotal / count // Simplified - same as rougeL
    };
  }
  
  /**
   * Simple tokenization
   */
  private static tokenize(text: string): string[] {
    return text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(token => token.length > 0);
  }
  
  /**
   * Compute n-gram precision
   */
  private static computeNgramPrecision(predTokens: string[], refTokens: string[], n: number): number {
    const predNgrams = this.getNgrams(predTokens, n);
    const refNgrams = this.getNgrams(refTokens, n);
    
    if (predNgrams.length === 0) return 0;
    
    let matches = 0;
    for (const ngram of predNgrams) {
      if (refNgrams.includes(ngram)) {
        matches++;
      }
    }
    
    return matches / predNgrams.length;
  }
  
  /**
   * Compute n-gram recall
   */
  private static computeNgramRecall(predTokens: string[], refTokens: string[], n: number): number {
    const predNgrams = this.getNgrams(predTokens, n);
    const refNgrams = this.getNgrams(refTokens, n);
    
    if (refNgrams.length === 0) return predNgrams.length === 0 ? 1 : 0;
    
    let matches = 0;
    for (const ngram of refNgrams) {
      if (predNgrams.includes(ngram)) {
        matches++;
      }
    }
    
    return matches / refNgrams.length;
  }
  
  /**
   * Get n-grams from token array
   */
  private static getNgrams(tokens: string[], n: number): string[] {
    const ngrams: string[] = [];
    for (let i = 0; i <= tokens.length - n; i++) {
      ngrams.push(tokens.slice(i, i + n).join(' '));
    }
    return ngrams;
  }
  
  /**
   * Compute longest common subsequence length
   */
  private static computeLCS(seq1: string[], seq2: string[]): number {
    const m = seq1.length;
    const n = seq2.length;
    const dp: number[][] = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));
    
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (seq1[i - 1] === seq2[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
      }
    }
    
    return dp[m][n];
  }
}