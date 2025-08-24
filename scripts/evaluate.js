#!/usr/bin/env node
/**
 * Simple CLI for evaluation - native Node.js implementation
 */

import { Evaluator } from './dist/evaluation/evaluator.js';
import * as path from 'path';

function printUsage() {
  console.log('📚 Graph-Counselor Evaluation CLI');
  console.log('');
  console.log('Usage:');
  console.log('  node evaluate.js [options]');
  console.log('');
  console.log('Required Options:');
  console.log('  --result-file <path>    Path to results JSONL file');
  console.log('  --model <name>          Model name for reporting');
  console.log('');
  console.log('Optional Options:');
  console.log('  --dataset <name>        Dataset name (default: unknown)');
  console.log('  --agent <type>          Agent type (default: unknown)');
  console.log('  --output <path>         Output file for detailed report');
  console.log('  --llm-eval              Enable LLM-based evaluation');
  console.log('  --llm-model <name>      LLM model for evaluation (default: gpt-4)');
  console.log('  --llm-api-key <key>     API key for LLM evaluation');
  console.log('  --llm-base-url <url>    Base URL for LLM API');
  console.log('  --batch-size <num>      Batch size for LLM evaluation (default: 10)');
  console.log('  --no-bleu               Disable BLEU computation');
  console.log('  --no-rouge              Disable ROUGE computation');
  console.log('  --help                  Show this help message');
  console.log('');
  console.log('Examples:');
  console.log('  node evaluate.js --result-file results.jsonl --model llama-3.1-70b --dataset amazon');
  console.log('  node evaluate.js --result-file results.jsonl --model gpt-4 --dataset dblp --llm-eval --llm-api-key sk-...');
  console.log('  node evaluate.js --result-file results.jsonl --model llama --dataset biomedical --output report.json');
}

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    resultFile: null,
    model: null,
    dataset: 'unknown',
    agent: 'unknown',
    output: null,
    llmEval: false,
    llmModel: 'gpt-4',
    llmApiKey: null,
    llmBaseUrl: null,
    batchSize: 10,
    computeBleu: true,
    computeRouge: true,
    help: false
  };
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    switch (arg) {
      case '--help':
      case '-h':
        options.help = true;
        break;
      case '--result-file':
        options.resultFile = args[++i];
        break;
      case '--model':
        options.model = args[++i];
        break;
      case '--dataset':
        options.dataset = args[++i];
        break;
      case '--agent':
        options.agent = args[++i];
        break;
      case '--output':
        options.output = args[++i];
        break;
      case '--llm-eval':
        options.llmEval = true;
        break;
      case '--llm-model':
        options.llmModel = args[++i];
        break;
      case '--llm-api-key':
        options.llmApiKey = args[++i];
        break;
      case '--llm-base-url':
        options.llmBaseUrl = args[++i];
        break;
      case '--batch-size':
        options.batchSize = parseInt(args[++i]);
        break;
      case '--no-bleu':
        options.computeBleu = false;
        break;
      case '--no-rouge':
        options.computeRouge = false;
        break;
      default:
        console.error(`❌ Unknown option: ${arg}`);
        printUsage();
        process.exit(1);
    }
  }
  
  return options;
}

async function main() {
  const options = parseArgs();
  
  if (options.help) {
    printUsage();
    process.exit(0);
  }
  
  // Validate required options
  if (!options.resultFile) {
    console.error('❌ Error: --result-file is required');
    printUsage();
    process.exit(1);
  }
  
  if (!options.model) {
    console.error('❌ Error: --model is required');
    printUsage();
    process.exit(1);
  }
  
  try {
    console.log('🚀 Starting Graph-Counselor Evaluation');
    console.log('═'.repeat(50));
    console.log(`📁 Result File: ${options.resultFile}`);
    console.log(`🎯 Model: ${options.model}`);
    console.log(`📊 Dataset: ${options.dataset}`);
    console.log(`🤖 Agent: ${options.agent}`);
    if (options.output) {
      console.log(`💾 Output: ${options.output}`);
    }
    console.log('');
    
    // Configure evaluator
    const config = {
      compute_exact_match: true,
      compute_bleu: options.computeBleu,
      compute_rouge: options.computeRouge,
      compute_llm_eval: options.llmEval,
      llm_eval_model: options.llmModel,
      llm_eval_api_key: options.llmApiKey,
      llm_eval_base_url: options.llmBaseUrl,
      output_file: options.output,
      save_detailed_results: true,
      batch_size: options.batchSize,
      max_retries: 3
    };
    
    // Run evaluation
    const evaluator = new Evaluator(config);
    const report = await evaluator.evaluateFromFile(
      options.resultFile,
      options.model,
      options.agent,
      options.dataset
    );
    
    // Print summary
    Evaluator.printSummary(report);
    
    // Print Python-style output for compatibility
    console.log('');
    console.log('📋 Python-compatible Output:');
    let pythonOutput = `${options.model}-${options.dataset} || EM: ${report.exact_match_score.toFixed(3)}`;
    
    if (report.bleu_score !== undefined) {
      pythonOutput += ` | Bleu: ${report.bleu_score.toFixed(3)}`;
    }
    
    if (report.rouge1_score !== undefined) {
      pythonOutput += ` | Rouge1: ${report.rouge1_score.toFixed(3)}`;
      pythonOutput += ` | Rouge2: ${report.rouge2_score.toFixed(3)}`;
      pythonOutput += ` | RougeL: ${report.rougeL_score.toFixed(3)}`;
    }
    
    if (report.llm_eval_score !== undefined) {
      pythonOutput += ` | LLM: ${report.llm_eval_score.toFixed(3)}`;
    }
    
    console.log(pythonOutput);
    
  } catch (error) {
    console.error('❌ Evaluation failed:', error.message);
    process.exit(1);
  }
}

main().catch(console.error);