/**
 * Main evaluation orchestrator - integrates all evaluation metrics
 */

import * as fs from 'fs';
import * as path from 'path';
import { EvaluationRecord, EvaluationReport, EvaluationConfig, MetricResult } from './types.js';
import { EvaluationMetrics } from './metrics.js';
import { LLMEvaluator } from './llmEvaluator.js';

export class Evaluator {
  private config: EvaluationConfig;
  
  constructor(config: Partial<EvaluationConfig> = {}) {
    this.config = {
      compute_exact_match: true,
      compute_bleu: true,
      compute_rouge: true,
      compute_llm_eval: false,
      save_detailed_results: true,
      batch_size: 10,
      max_retries: 3,
      ...config
    };
  }
  
  /**
   * Evaluate results from a JSONL file (matches Python eval format)
   */
  async evaluateFromFile(
    resultFile: string,
    modelName: string,
    agentType: string = 'unknown',
    dataset: string = 'unknown'
  ): Promise<EvaluationReport> {
    console.log(`📊 Loading evaluation data from: ${resultFile}`);
    
    const records = this.loadResultsFile(resultFile);
    console.log(`   Loaded ${records.length} evaluation records`);
    
    return await this.evaluate(records, modelName, agentType, dataset);
  }
  
  /**
   * Evaluate from array of evaluation records
   */
  async evaluate(
    records: EvaluationRecord[],
    modelName: string,
    agentType: string = 'unknown',
    dataset: string = 'unknown'
  ): Promise<EvaluationReport> {
    console.log(`🧮 Starting evaluation of ${records.length} records...`);
    
    const predictions = records.map(r => r.model_answer || '');
    const references = records.map(r => r.gt_answer);
    const questions = records.map(r => r.question);
    
    const report: EvaluationReport = {
      total_questions: records.length,
      correct_answers: 0,
      exact_match_score: 0,
      avg_steps: 0,
      avg_reflection_rounds: 0,
      detailed_results: records,
      evaluation_timestamp: new Date().toISOString(),
      model_name: modelName,
      agent_type: agentType
    };
    
    // Compute exact match
    if (this.config.compute_exact_match) {
      console.log('   Computing exact match...');
      report.exact_match_score = EvaluationMetrics.computeExactMatch(predictions, references);
      report.correct_answers = Math.round(report.exact_match_score * records.length);
      console.log(`   ✅ Exact Match: ${(report.exact_match_score * 100).toFixed(1)}%`);
    }
    
    // Compute language metrics (BLEU, ROUGE)
    if (this.config.compute_bleu || this.config.compute_rouge) {
      console.log('   Computing language metrics...');
      const languageMetrics = EvaluationMetrics.computeSimpleROUGE(predictions, references);
      
      if (this.config.compute_bleu) {
        report.bleu_score = languageMetrics.bleu;
        console.log(`   ✅ BLEU: ${languageMetrics.bleu.toFixed(3)}`);
      }
      
      if (this.config.compute_rouge) {
        report.rouge1_score = languageMetrics.rouge1;
        report.rouge2_score = languageMetrics.rouge2;
        report.rougeL_score = languageMetrics.rougeL;
        console.log(`   ✅ ROUGE-1: ${languageMetrics.rouge1.toFixed(3)}`);
        console.log(`   ✅ ROUGE-2: ${languageMetrics.rouge2.toFixed(3)}`);
        console.log(`   ✅ ROUGE-L: ${languageMetrics.rougeL.toFixed(3)}`);
      }
    }
    
    // Compute LLM evaluation
    if (this.config.compute_llm_eval && this.config.llm_eval_model) {
      console.log(`   Computing LLM evaluation with ${this.config.llm_eval_model}...`);
      try {
        const llmEvaluator = new LLMEvaluator(
          this.config.llm_eval_model,
          this.config.llm_eval_base_url,
          this.config.llm_eval_api_key
        );
        
        const llmResult = await llmEvaluator.evaluateWithLLM(
          predictions,
          references,
          questions,
          this.config.batch_size,
          this.config.max_retries
        );
        
        report.llm_eval_score = llmResult.score;
        report.llm_eval_model = this.config.llm_eval_model;
        console.log(`   ✅ LLM Eval: ${(llmResult.score * 100).toFixed(1)}%`);
      } catch (error) {
        console.warn(`   ⚠️ LLM evaluation failed:`, error);
      }
    }
    
    // Compute performance metrics
    const stepsData = records.filter(r => r.steps !== undefined).map(r => r.steps!);
    const reflectionData = records.filter(r => r.reflection_rounds !== undefined).map(r => r.reflection_rounds!);
    
    report.avg_steps = stepsData.length > 0 ? stepsData.reduce((a, b) => a + b, 0) / stepsData.length : 0;
    report.avg_reflection_rounds = reflectionData.length > 0 ? reflectionData.reduce((a, b) => a + b, 0) / reflectionData.length : 0;
    
    console.log(`   ✅ Avg Steps: ${report.avg_steps.toFixed(1)}`);
    console.log(`   ✅ Avg Reflection Rounds: ${report.avg_reflection_rounds.toFixed(1)}`);
    
    // Save results
    if (this.config.output_file) {
      await this.saveReport(report, this.config.output_file);
    }
    
    console.log(`🎯 Evaluation complete!`);
    
    return report;
  }
  
  /**
   * Load results from JSONL file (Python eval format)
   */
  private loadResultsFile(filePath: string): EvaluationRecord[] {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Result file not found: ${filePath}`);
    }
    
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.trim().split('\n').filter(line => line.trim());
    
    const records: EvaluationRecord[] = [];
    for (let i = 0; i < lines.length; i++) {
      try {
        const parsed = JSON.parse(lines[i]);
        const record: EvaluationRecord = {
          qid: parsed.qid || `q_${i}`,
          question: parsed.question,
          model_answer: parsed.model_answer,
          gt_answer: parsed.gt_answer,
          steps: parsed.steps,
          reflection_rounds: parsed.reflection_rounds,
          agent_type: parsed.agent_type,
          dataset: parsed.dataset,
          timestamp: parsed.timestamp
        };
        records.push(record);
      } catch (error) {
        console.warn(`Warning: Failed to parse line ${i + 1}: ${error}`);
      }
    }
    
    return records;
  }
  
  /**
   * Save evaluation report to file
   */
  private async saveReport(report: EvaluationReport, outputPath: string): Promise<void> {
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    // Save full report as JSON
    fs.writeFileSync(outputPath, JSON.stringify(report, null, 2));
    
    // Also save a summary as text
    const summaryPath = outputPath.replace('.json', '_summary.txt');
    const summary = this.generateSummaryText(report);
    fs.writeFileSync(summaryPath, summary);
    
    console.log(`   📁 Report saved to: ${outputPath}`);
    console.log(`   📁 Summary saved to: ${summaryPath}`);
  }
  
  /**
   * Generate human-readable summary text
   */
  private generateSummaryText(report: EvaluationReport): string {
    const lines = [
      `Evaluation Report`,
      `================`,
      ``,
      `Model: ${report.model_name}`,
      `Agent Type: ${report.agent_type}`,
      `Evaluation Time: ${report.evaluation_timestamp}`,
      `Total Questions: ${report.total_questions}`,
      ``,
      `Accuracy Metrics:`,
      `- Exact Match: ${(report.exact_match_score * 100).toFixed(1)}% (${report.correct_answers}/${report.total_questions})`,
    ];
    
    if (report.bleu_score !== undefined) {
      lines.push(`- BLEU Score: ${report.bleu_score.toFixed(3)}`);
    }
    
    if (report.rouge1_score !== undefined) {
      lines.push(`- ROUGE-1: ${report.rouge1_score.toFixed(3)}`);
      lines.push(`- ROUGE-2: ${report.rouge2_score!.toFixed(3)}`);
      lines.push(`- ROUGE-L: ${report.rougeL_score!.toFixed(3)}`);
    }
    
    if (report.llm_eval_score !== undefined) {
      lines.push(`- LLM Evaluation (${report.llm_eval_model}): ${(report.llm_eval_score * 100).toFixed(1)}%`);
    }
    
    lines.push(
      ``,
      `Performance Metrics:`,
      `- Average Steps: ${report.avg_steps.toFixed(1)}`,
      `- Average Reflection Rounds: ${report.avg_reflection_rounds.toFixed(1)}`,
      ``
    );
    
    return lines.join('\n');
  }
  
  /**
   * Print evaluation summary to console
   */
  static printSummary(report: EvaluationReport): void {
    console.log('\n📊 EVALUATION SUMMARY');
    console.log('═'.repeat(50));
    console.log(`🎯 Model: ${report.model_name}`);
    console.log(`🤖 Agent: ${report.agent_type}`);
    console.log(`📝 Questions: ${report.total_questions}`);
    console.log(`✅ Correct: ${report.correct_answers} (${(report.exact_match_score * 100).toFixed(1)}%)`);
    
    if (report.bleu_score !== undefined) {
      console.log(`📈 BLEU: ${report.bleu_score.toFixed(3)}`);
    }
    
    if (report.rouge1_score !== undefined) {
      console.log(`📈 ROUGE-1: ${report.rouge1_score.toFixed(3)}`);
      console.log(`📈 ROUGE-L: ${report.rougeL_score!.toFixed(3)}`);
    }
    
    if (report.llm_eval_score !== undefined) {
      console.log(`🧠 LLM Eval: ${(report.llm_eval_score * 100).toFixed(1)}%`);
    }
    
    console.log(`⚡ Avg Steps: ${report.avg_steps.toFixed(1)}`);
    console.log(`🔄 Avg Reflections: ${report.avg_reflection_rounds.toFixed(1)}`);
    console.log('═'.repeat(50));
  }
}