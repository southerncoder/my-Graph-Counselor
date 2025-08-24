#!/usr/bin/env node
/**
 * CLI for evaluation - TypeScript port of eval_Llama.py and eval_Qwen.py
 */

import { Command } from 'commander';
import { Evaluator } from '../evaluation/evaluator.js';
import { EvaluationConfig } from '../evaluation/types.js';

const program = new Command();

program
  .name('evaluate')
  .description('Evaluate Graph-Counselor model results')
  .version('1.0.0');

program
  .option('-f, --result-file <file>', 'Path to results JSONL file')
  .option('-m, --model <model>', 'Model name for reporting')
  .option('-d, --dataset <dataset>', 'Dataset name for reporting')
  .option('-a, --agent <agent>', 'Agent type for reporting', 'unknown')
  .option('-o, --output <file>', 'Output file for evaluation report')
  .option('--exact-match', 'Compute exact match accuracy', true)
  .option('--bleu', 'Compute BLEU score', true)
  .option('--rouge', 'Compute ROUGE score', true)
  .option('--llm-eval', 'Compute LLM-based evaluation')
  .option('--llm-model <model>', 'LLM model for evaluation', 'gpt-4')
  .option('--llm-api-key <key>', 'API key for LLM evaluation')
  .option('--llm-base-url <url>', 'Base URL for LLM evaluation API')
  .option('--batch-size <size>', 'Batch size for LLM evaluation', '10')
  .option('--max-retries <retries>', 'Max retries for LLM evaluation', '3')
  .option('--no-save', 'Do not save detailed results')
  .action(async (options) => {
    try {
      // Validate required options
      if (!options.resultFile) {
        console.error('❌ Error: --result-file is required');
        process.exit(1);
      }
      
      if (!options.model) {
        console.error('❌ Error: --model is required');
        process.exit(1);
      }
      
      // Build evaluation config
      const config: EvaluationConfig = {
        compute_exact_match: options.exactMatch,
        compute_bleu: options.bleu,
        compute_rouge: options.rouge,
        compute_llm_eval: options.llmEval,
        llm_eval_model: options.llmModel,
        llm_eval_api_key: options.llmApiKey,
        llm_eval_base_url: options.llmBaseUrl,
        output_file: options.output,
        save_detailed_results: options.save !== false,
        batch_size: parseInt(options.batchSize),
        max_retries: parseInt(options.maxRetries)
      };
      
      console.log('🚀 Starting Graph-Counselor Evaluation');
      console.log('═'.repeat(50));
      console.log(`📁 Result File: ${options.resultFile}`);
      console.log(`🎯 Model: ${options.model}`);
      console.log(`📊 Dataset: ${options.dataset || 'unknown'}`);
      console.log(`🤖 Agent: ${options.agent}`);
      console.log('');
      
      // Create evaluator and run evaluation
      const evaluator = new Evaluator(config);
      const report = await evaluator.evaluateFromFile(
        options.resultFile,
        options.model,
        options.agent,
        options.dataset || 'unknown'
      );
      
      // Print summary
      Evaluator.printSummary(report);
      
      // Print Python-style output for compatibility
      console.log('');
      console.log('📋 Python-style Output:');
      console.log(`${options.model}-${options.dataset || 'unknown'} || EM: ${report.exact_match_score.toFixed(3)}${report.bleu_score ? ` | Bleu: ${report.bleu_score.toFixed(3)}` : ''}${report.rouge1_score ? ` | Rouge1: ${report.rouge1_score.toFixed(3)} | Rouge2: ${report.rouge2_score!.toFixed(3)} | RougeL: ${report.rougeL_score!.toFixed(3)}` : ''}${report.llm_eval_score ? ` | LLM: ${report.llm_eval_score.toFixed(3)}` : ''}`);
      
    } catch (error) {
      console.error('❌ Evaluation failed:', error);
      process.exit(1);
    }
  });

// Examples command
program
  .command('examples')
  .description('Show usage examples')
  .action(() => {
    console.log('📚 Graph-Counselor Evaluation Examples:');
    console.log('');
    console.log('Basic evaluation:');
    console.log('  evaluate -f results.jsonl -m llama-3.1-70b -d amazon');
    console.log('');
    console.log('With LLM evaluation:');
    console.log('  evaluate -f results.jsonl -m llama-3.1-70b -d amazon --llm-eval --llm-api-key sk-...');
    console.log('');
    console.log('Custom LLM evaluation with local model:');
    console.log('  evaluate -f results.jsonl -m llama-3.1-70b -d amazon --llm-eval --llm-model Llama-3.1-70B-Instruct --llm-base-url http://localhost:8000/v1');
    console.log('');
    console.log('Save detailed report:');
    console.log('  evaluate -f results.jsonl -m llama-3.1-70b -d amazon -o evaluation_report.json');
  });

// If no command provided, show help
if (process.argv.length <= 2) {
  program.help();
}

program.parse(process.argv);