#!/usr/bin/env node
/**
 * Main CLI for Graph-Counselor - Comprehensive command-line interface
 * Provides experiment orchestration, evaluation, and utilities
 */

import { Command } from 'commander';
import * as path from 'path';
import * as fs from 'fs';
import { ExperimentRunner } from '../runner/experimentRunner.js';
import { ConfigManager, ExperimentConfig } from '../utils/configManager.js';
import { Evaluator } from '../evaluation/evaluator.js';
import { DataLoader } from '../utils/dataLoader.js';
import { ProviderChecker } from '../utils/providerChecker.js';
import { BatchRunner, BatchExperimentConfig } from './batchRunner.js';
import { VisualizationGenerator } from './visualizationGenerator.js';

function showHelp(): void {
    console.log('');
    console.log('🧭 Graph-Counselor CLI Usage Examples:');
    console.log('');
    
    console.log('🔬 Run Single Experiments:');
    console.log('  graph-counselor experiment -d amazon -m qwen/qwen3-4b-thinking-2507 -p lmstudio');
    console.log('  graph-counselor exp -d dblp -m qwen/qwen3-4b-thinking-2507 -r Reflexion -c compound --max-steps 20');
    console.log('  graph-counselor experiment --dataset biomedical --model qwen/qwen3-4b-thinking-2507 --provider lmstudio --reflexion Last_attempt_and_Reflexion');
    console.log('');
    
    console.log('🚀 Batch Experiments:');
    console.log('  graph-counselor batch --create-sample batch-config.json');
    console.log('  graph-counselor batch -c batch-config.json');
    console.log('  graph-counselor batch -c batch-config.json --parallel --max-concurrent 4');
    console.log('  graph-counselor batch -c batch-config.json --output-dir ./my-batch-results');
    console.log('');
    
    console.log('📊 Evaluate Results:');
    console.log('  graph-counselor evaluate -f results.jsonl -m gpt-4 -d amazon');
    console.log('  graph-counselor eval -f results.jsonl -m llama-70b --llm-eval --llm-model gpt-4');
    console.log('  graph-counselor evaluate -f results.jsonl -m local-model --llm-eval --llm-base-url http://localhost:1234');
    console.log('');
    
    console.log('📈 Visualize Results:');
    console.log('  graph-counselor visualize -f batch-results/batch-results-*.json');
    console.log('  graph-counselor viz -f results.csv --format markdown --output-dir ./reports');
    console.log('  graph-counselor visualize -f results.json --no-charts --open');
    console.log('  graph-counselor analyze -f result1.json result2.json --compare-models');
    console.log('');
    
    console.log('📚 Dataset Management:');
    console.log('  graph-counselor dataset list');
    console.log('  graph-counselor dataset info amazon');
    console.log('  graph-counselor dataset validate biomedical');
    console.log('');
}

const program = new Command();

program
  .name('graph-counselor')
  .description('Graph-Counselor: Multi-Agent Graph Exploration System')
  .version('1.0.0');

// =============================================================================
// EXPERIMENT COMMAND
// =============================================================================
program
  .command('experiment')
  .alias('exp')
  .description('Run a Graph-Counselor experiment')
  .option('-d, --dataset <name>', 'Dataset to use (amazon, biomedical, dblp, goodreads, legal, maple)')
  .option('-m, --model <name>', 'Model to use')
  .option('--eval-model <name>', 'Evaluation model (defaults to main model)')
  .option('--reflect-model <name>', 'Reflection model (defaults to main model)')
  .option('--provider <provider>', 'Model provider (openai, lmstudio, ollama, vllm)')
  .option('--api-key <key>', 'API key for the model provider')
  .option('--api-url <url>', 'API endpoint URL')
  .option('--max-steps <n>', 'Maximum reasoning steps')
  .option('--max-reflections <n>', 'Maximum reflection rounds')
  .option('--reflection-strategy <strategy>', 'Reflection strategy (None, Last_attempt, Reflexion, Last_attempt_and_Reflexion)')
  .option('--compound-strategy <strategy>', 'Compound function strategy (None, compound, plan_compound, plan)')
  .option('--judge-method <method>', 'Answer judging method (llm, groundtruth)')
  .option('--zero-shot', 'Use zero-shot prompting (no examples)')
  .option('-o, --output <file>', 'Output file for results')
  .option('--logs-dir <dir>', 'Directory for detailed logs')
  .option('--config <file>', 'Load configuration from JSON file')
  .option('--save-config <file>', 'Save configuration to JSON file')
  .option('--dry-run', 'Print configuration and exit without running')
  .option('--questions <range>', 'Question range to process (e.g., "1-10", "5", "1,3,5")')
  .action(async (options) => {
    try {
      console.log('🔬 Graph-Counselor Experiment Runner');
      console.log('═'.repeat(50));
      
      // Create configuration
      const configManager = new ConfigManager();
      let config: ExperimentConfig;
      
      if (options.config) {
        console.log(`📁 Loading configuration from: ${options.config}`);
        config = configManager.loadFromFile(options.config);
      } else {
        config = configManager.getConfig();
      }
      
      // Apply command line overrides (only if explicitly provided)
      const updates: Partial<ExperimentConfig> = {};
      
      // Set default dataPath only if not already configured in loaded config
      if (!config.dataPath || config.dataPath === '') {
        const dataset = options.dataset || config.dataset || 'dblp'; // Use config dataset if available
        updates.dataPath = `../data/processed_data/${dataset}`;
      }
      
      // Only override config values if CLI options were explicitly provided
      if (options.dataset) {
        updates.dataset = options.dataset;
        // Update dataPath based on dataset
        updates.dataPath = `../data/processed_data/${options.dataset}`;
      }
      if (options.model) updates.modelName = options.model;
      if (options.evalModel) updates.evalModelName = options.evalModel;
      if (options.reflectModel) updates.reflectModelName = options.reflectModel;
      if (options.provider) updates.modelProvider = options.provider;
      if (options.apiKey) updates.openaiApiKey = options.apiKey;
      if (options.apiUrl) updates.apiUrl = options.apiUrl;
      if (options.maxSteps) updates.maxSteps = parseInt(options.maxSteps);
      if (options.maxReflections) updates.maxReflections = parseInt(options.maxReflections);
      if (options.reflectionStrategy) updates.reflexionStrategy = options.reflectionStrategy;
      if (options.compoundStrategy) updates.compoundStrategy = options.compoundStrategy;
      if (options.judgeMethod) updates.judgeCorrect = options.judgeMethod;
      if (options.zeroShot) updates.zeroShot = true;
      if (options.output) updates.savePath = options.output;
      if (options.logsDir) updates.logsDir = options.logsDir;
      
      configManager.updateConfig(updates);
      config = configManager.getConfig();
      
      // Save configuration if requested
      if (options.saveConfig) {
        configManager.saveToFile(options.saveConfig);
        console.log(`💾 Configuration saved to: ${options.saveConfig}`);
      }
      
      // Print configuration
      configManager.printConfig();
      
      // Check provider availability
      console.log('🔍 Checking model provider availability...');
      const providerStatus = await ProviderChecker.getAvailableProvider([config.modelProvider, 'mock']);
      ProviderChecker.printProviderStatus(providerStatus);
      
      if (options.dryRun) {
        console.log('🏃 Dry run complete - configuration validated');
        return;
      }
      
      // Create and run experiment
      const runner = new ExperimentRunner(config);
      await runner.initialize();
      
      // Parse question range if specified
      let questionIndices: number[] | undefined;
      if (options.questions) {
        questionIndices = parseQuestionRange(options.questions);
        console.log(`🎯 Processing questions: ${questionIndices.join(', ')}`);
      }
      
      console.log('🚀 Starting experiment...');
      const results = await runner.runExperiment();
      
      console.log('\n🎉 Experiment completed successfully!');
      console.log(`📊 Final accuracy: ${(results.accuracy * 100).toFixed(2)}%`);
      console.log(`📁 Results saved to: ${config.savePath}`);
      
    } catch (error) {
      console.error('💥 Experiment failed:', error);
      process.exit(1);
    }
  });

// =============================================================================
// BATCH COMMAND
// =============================================================================
program
  .command('batch')
  .description('Run batch experiments with multiple configurations')
  .option('-c, --config <file>', 'Batch configuration file (JSON)')
  .option('--create-sample <file>', 'Create a sample batch configuration file')
  .option('--parallel', 'Run experiments in parallel')
  .option('--max-concurrent <n>', 'Maximum concurrent experiments', '2')
  .option('--output-dir <dir>', 'Output directory for batch results', './batch-results')
  .action(async (options) => {
    try {
      console.log('🔬 Graph-Counselor Batch Runner');
      console.log('═'.repeat(50));
      
      // Create sample configuration
      if (options.createSample) {
        const sampleConfig = BatchRunner.createSampleBatchConfig();
        fs.writeFileSync(options.createSample, JSON.stringify(sampleConfig, null, 2));
        console.log(`📝 Sample batch configuration created: ${options.createSample}`);
        console.log('');
        console.log('Edit the configuration file to customize:');
        console.log('- datasets: List of datasets to test');
        console.log('- models: List of model names');
        console.log('- providers: List of model providers');
        console.log('- strategies: Reflection and compound strategies');
        console.log('- commonConfig: Shared experiment settings');
        console.log('');
        console.log(`Run batch with: graph-counselor batch -c ${options.createSample}`);
        return;
      }
      
      // Validate required options
      if (!options.config) {
        console.error('❌ Error: --config is required (or use --create-sample to generate one)');
        console.log('');
        console.log('Example usage:');
        console.log('  graph-counselor batch --create-sample batch-config.json');
        console.log('  graph-counselor batch -c batch-config.json');
        process.exit(1);
      }
      
      // Load batch configuration
      console.log(`📁 Loading batch configuration: ${options.config}`);
      const batchConfig = BatchRunner.loadBatchConfig(options.config);
      
      // Apply CLI overrides
      if (options.parallel) batchConfig.parallel = true;
      if (options.maxConcurrent) batchConfig.maxConcurrent = parseInt(options.maxConcurrent);
      if (options.outputDir) batchConfig.outputDir = options.outputDir;
      
      console.log(`📊 Batch: ${batchConfig.name}`);
      console.log(`📁 Output: ${batchConfig.outputDir}`);
      console.log(`⚡ Parallel: ${batchConfig.parallel ? 'Yes' : 'No'}`);
      if (batchConfig.parallel) {
        console.log(`🔄 Max concurrent: ${batchConfig.maxConcurrent}`);
      }
      console.log('');
      
      // Check provider availability for all providers in batch
      console.log('🔍 Checking providers...');
      for (const provider of batchConfig.providers) {
        const status = await ProviderChecker.getAvailableProvider([provider]);
        ProviderChecker.printProviderStatus(status);
      }
      console.log('');
      
      // Run batch
      const batchRunner = new BatchRunner(batchConfig);
      const summary = await batchRunner.runBatch();
      
      // Print results
      console.log('\\n🎉 Batch completed!');
      console.log('═'.repeat(50));
      console.log(`📊 Total experiments: ${summary.totalExperiments}`);
      console.log(`✅ Successful: ${summary.successful}`);
      console.log(`❌ Failed: ${summary.failed}`);
      console.log(`📈 Average accuracy: ${(summary.averageAccuracy * 100).toFixed(2)}%`);
      console.log(`⏱️  Total duration: ${Math.round(summary.duration / 1000)}s`);
      
      if (summary.bestExperiment) {
        console.log('');
        console.log('🏆 Best Performance:');
        console.log(`   ${summary.bestExperiment.experimentId}`);
        console.log(`   Accuracy: ${(summary.bestExperiment.accuracy! * 100).toFixed(2)}%`);
      }
      
      console.log(`\\n📁 Results saved to: ${batchConfig.outputDir}`);
      
    } catch (error) {
      console.error('💥 Batch execution failed:', error);
      process.exit(1);
    }
  });

// =============================================================================
// EVALUATE COMMAND
// =============================================================================
program
  .command('evaluate')
  .alias('eval')
  .description('Evaluate experiment results')
  .option('-f, --file <file>', 'Results file (JSONL format)')
  .option('-m, --model <name>', 'Model name for reporting')
  .option('-d, --dataset <name>', 'Dataset name for reporting')
  .option('-a, --agent <type>', 'Agent type', 'graph_agent')
  .option('-o, --output <file>', 'Output file for evaluation report')
  .option('--exact-match', 'Compute exact match accuracy', true)
  .option('--bleu', 'Compute BLEU score', true)
  .option('--rouge', 'Compute ROUGE score', true)
  .option('--llm-eval', 'Enable LLM-based evaluation')
  .option('--llm-model <model>', 'LLM model for evaluation')
  .option('--llm-api-key <key>', 'API key for LLM evaluation')
  .option('--llm-base-url <url>', 'Base URL for LLM API')
  .option('--batch-size <size>', 'Batch size for LLM evaluation', '10')
  .option('--max-retries <n>', 'Max retries for LLM evaluation', '3')
  .action(async (options) => {
    try {
      console.log('📊 Graph-Counselor Evaluation');
      console.log('═'.repeat(50));
      
      // Validate required options
      if (!options.file) {
        console.error('❌ Error: --file is required');
        process.exit(1);
      }
      
      if (!options.model) {
        console.error('❌ Error: --model is required');
        process.exit(1);
      }
      
      // Validate file exists
      if (!fs.existsSync(options.file)) {
        console.error(`❌ Results file not found: ${options.file}`);
        process.exit(1);
      }
      
      // Configure LLM evaluation if requested
      if (options.llmEval) {
        console.log('🔍 Checking LLM evaluation provider...');
        const providers = [];
        if (options.llmBaseUrl?.includes('localhost:1234')) providers.push('lmstudio');
        if (options.llmApiKey) providers.push('openai');
        providers.push('mock');
        
        const providerStatus = await ProviderChecker.getAvailableProvider(providers);
        ProviderChecker.printProviderStatus(providerStatus);
        
        if (providerStatus.provider === 'lmstudio') {
          options.llmBaseUrl = providerStatus.endpoint;
          const chatModels = providerStatus.models?.filter(m => 
            !m.toLowerCase().includes('embed') && 
            !m.toLowerCase().includes('thinking')
          );
          if (chatModels && chatModels.length > 0 && !options.llmModel) {
            options.llmModel = chatModels[0];
          }
        }
      }
      
      // Build evaluation config
      const evalConfig = {
        compute_exact_match: options.exactMatch,
        compute_bleu: options.bleu,
        compute_rouge: options.rouge,
        compute_llm_eval: options.llmEval,
        llm_eval_model: options.llmModel,
        llm_eval_api_key: options.llmApiKey,
        llm_eval_base_url: options.llmBaseUrl,
        output_file: options.output,
        save_detailed_results: true,
        batch_size: parseInt(options.batchSize),
        max_retries: parseInt(options.maxRetries)
      };
      
      console.log(`📁 Evaluating: ${options.file}`);
      console.log(`🎯 Model: ${options.model}`);
      console.log(`📊 Dataset: ${options.dataset || 'unknown'}`);
      if (options.llmEval) {
        console.log(`🧠 LLM Evaluation: ${options.llmModel || 'auto-detect'}`);
      }
      console.log('');
      
      // Run evaluation
      const evaluator = new Evaluator(evalConfig);
      const report = await evaluator.evaluateFromFile(
        options.file,
        options.model,
        options.agent,
        options.dataset || 'unknown'
      );
      
      // Print results
      Evaluator.printSummary(report);
      
      // Python-compatible output
      console.log('\\n📋 Results Summary:');
      const metrics = [];
      metrics.push(`EM: ${report.exact_match_score.toFixed(3)}`);
      if (report.bleu_score !== undefined) metrics.push(`BLEU: ${report.bleu_score.toFixed(3)}`);
      if (report.rouge1_score !== undefined) {
        metrics.push(`ROUGE-1: ${report.rouge1_score.toFixed(3)}`);
        metrics.push(`ROUGE-2: ${report.rouge2_score!.toFixed(3)}`);
        metrics.push(`ROUGE-L: ${report.rougeL_score!.toFixed(3)}`);
      }
      if (report.llm_eval_score !== undefined) metrics.push(`LLM: ${report.llm_eval_score.toFixed(3)}`);
      
      console.log(`${options.model}-${options.dataset || 'unknown'} || ${metrics.join(' | ')}`);
      
    } catch (error) {
      console.error('💥 Evaluation failed:', error);
      process.exit(1);
    }
  });

// =============================================================================
// VISUALIZE COMMAND
// =============================================================================
program
  .command('visualize')
  .alias('viz')
  .description('Generate visualizations and reports from experiment results')
  .option('-f, --file <file>', 'Results file (JSON, CSV, or JSONL format)')
  .option('--format <format>', 'Output format (html, markdown, json)', 'html')
  .option('--output-dir <dir>', 'Output directory for reports', './visualization-reports')
  .option('--no-charts', 'Disable chart generation')
  .option('--no-statistics', 'Disable statistics section')
  .option('--no-comparisons', 'Disable comparison tables')
  .option('--open', 'Open generated report in browser (HTML only)')
  .action(async (options) => {
    try {
      console.log('📊 Graph-Counselor Visualization Generator');
      console.log('═'.repeat(50));
      
      // Validate required options
      if (!options.file) {
        console.error('❌ Error: --file is required');
        console.log('');
        console.log('Example usage:');
        console.log('  graph-counselor visualize -f batch-results/batch-results-*.json');
        console.log('  graph-counselor viz -f results.csv --format markdown');
        console.log('  graph-counselor visualize -f results.json --no-charts --output-dir ./reports');
        process.exit(1);
      }
      
      // Validate file exists
      if (!fs.existsSync(options.file)) {
        console.error(`❌ Results file not found: ${options.file}`);
        process.exit(1);
      }
      
      // Create visualization config
      const vizConfig = {
        outputDir: options.outputDir,
        format: options.format,
        includeCharts: options.charts !== false,
        includeStatistics: options.statistics !== false,
        includeComparisons: options.comparisons !== false
      };
      
      console.log(`📁 Input file: ${options.file}`);
      console.log(`📊 Format: ${vizConfig.format}`);
      console.log(`📁 Output: ${vizConfig.outputDir}`);
      console.log(`📈 Charts: ${vizConfig.includeCharts ? 'Yes' : 'No'}`);
      console.log(`📊 Statistics: ${vizConfig.includeStatistics ? 'Yes' : 'No'}`);
      console.log(`📋 Comparisons: ${vizConfig.includeComparisons ? 'Yes' : 'No'}`);
      console.log('');
      
      // Generate visualization
      const generator = new VisualizationGenerator(vizConfig);
      const reportPath = await generator.generateReport(options.file);
      
      console.log('\\n🎉 Visualization generated successfully!');
      console.log(`📄 Report: ${reportPath}`);
      
      // Open in browser if requested and HTML format
      if (options.open && vizConfig.format === 'html') {
        console.log('🌐 Opening report in browser...');
        const { exec } = await import('child_process');
        const absolutePath = path.resolve(reportPath);
        exec(`start "" "${absolutePath}"`, (error) => {
          if (error) {
            console.log('❌ Could not open browser automatically');
            console.log(`Open manually: file://${absolutePath}`);
          }
        });
      }
      
    } catch (error) {
      console.error('💥 Visualization generation failed:', error);
      process.exit(1);
    }
  });

// =============================================================================
// ANALYZE COMMAND
// =============================================================================
program
  .command('analyze')
  .description('Advanced analysis of experiment results')
  .option('-f, --files <files...>', 'Multiple result files to compare')
  .option('-d, --directory <dir>', 'Directory containing multiple result files')
  .option('--compare-models', 'Compare performance across different models')
  .option('--compare-datasets', 'Compare performance across different datasets')
  .option('--compare-strategies', 'Compare performance across different strategies')
  .option('--statistical-tests', 'Run statistical significance tests')
  .option('--output <file>', 'Output file for analysis report')
  .action(async (options) => {
    try {
      console.log('🔬 Graph-Counselor Advanced Analysis');
      console.log('═'.repeat(40));
      
      // TODO: Implement advanced analysis functionality
      console.log('🚧 Advanced analysis functionality coming soon...');
      console.log('');
      console.log('Planned features:');
      console.log('- Multi-experiment comparison');
      console.log('- Statistical significance testing');
      console.log('- Performance trend analysis');
      console.log('- Cross-dataset performance patterns');
      console.log('- Strategy effectiveness analysis');
      console.log('');
      console.log('For now, use the visualize command for basic reporting:');
      console.log('  graph-counselor visualize -f your-results.json');
      
    } catch (error) {
      console.error('💥 Analysis failed:', error);
      process.exit(1);
    }
  });

// =============================================================================
// DATASET COMMANDS
// =============================================================================
const datasetCmd = program
  .command('dataset')
  .description('Dataset management and utilities');

datasetCmd
  .command('list')
  .description('List available datasets')
  .action(async () => {
    try {
      console.log('📚 Available Datasets:');
      console.log('═'.repeat(30));
      
      const dataLoader = new DataLoader();
      const datasetNames = dataLoader.getAvailableDatasets();
      
      // Load basic info for each dataset
      const datasets = [];
      for (const name of datasetNames) {
        try {
          const result = await dataLoader.loadDataset(name);
          datasets.push({
            name,
            description: `${Object.keys(result.nodeTextKeys).join(', ')} graph dataset`,
            questionCount: result.questions.length,
            hasGraph: Object.keys(result.graphData).length > 0,
            nodeTypes: Object.keys(result.nodeTextKeys)
          });
        } catch (error) {
          datasets.push({
            name,
            description: 'Error loading dataset',
            questionCount: 0,
            hasGraph: false,
            nodeTypes: []
          });
        }
      }
      
      for (const dataset of datasets) {
        console.log(`📊 ${dataset.name.padEnd(12)} - ${dataset.description}`);
        console.log(`   Questions: ${dataset.questionCount}`);
        console.log(`   Graph: ${dataset.hasGraph ? '✅' : '❌ (synthetic)'}`);
        if (dataset.nodeTypes.length > 0) {
          console.log(`   Node types: ${dataset.nodeTypes.join(', ')}`);
        }
        console.log('');
      }
      
    } catch (error) {
      console.error('💥 Failed to list datasets:', error);
      process.exit(1);
    }
  });

datasetCmd
  .command('info <name>')
  .description('Show detailed information about a dataset')
  .action(async (name) => {
    try {
      console.log(`📊 Dataset Information: ${name}`);
      console.log('═'.repeat(40));
      
      const dataLoader = new DataLoader();
      const result = await dataLoader.loadDataset(name);
      
      console.log(`📁 Dataset: ${result.dataset}`);
      console.log(`❓ Questions: ${result.questions.length}`);
      console.log(`🔗 Graph nodes: ${Object.keys(result.graphData).length}`);
      console.log(`🗂️  Node types: ${Object.keys(result.nodeTextKeys).join(', ')}`);
      console.log('');
      
      // Show sample questions
      console.log('📝 Sample Questions:');
      const sampleSize = Math.min(3, result.questions.length);
      for (let i = 0; i < sampleSize; i++) {
        const q = result.questions[i];
        console.log(`   ${i + 1}. ${q.question}`);
        console.log(`      Answer: ${q.answer}`);
        console.log('');
      }
      
    } catch (error) {
      console.error(`💥 Failed to load dataset ${name}:`, error);
      process.exit(1);
    }
  });

// =============================================================================
// PROVIDER COMMANDS
// =============================================================================
const providerCmd = program
  .command('provider')
  .description('Model provider management and testing');

providerCmd
  .command('list')
  .description('List available model providers')
  .action(async () => {
    console.log('🤖 Checking Model Providers:');
    console.log('═'.repeat(35));
    
    const providers = ['lmstudio', 'openai', 'ollama', 'vllm'];
    
    for (const provider of providers) {
      try {
        const status = await ProviderChecker.getAvailableProvider([provider]);
        if (status.available) {
          console.log(`✅ ${provider.padEnd(10)} - Available`);
          if (status.endpoint) console.log(`   Endpoint: ${status.endpoint}`);
          if (status.models && status.models.length > 0) {
            console.log(`   Models: ${status.models.slice(0, 3).join(', ')}${status.models.length > 3 ? ` (+${status.models.length - 3} more)` : ''}`);
          }
        } else {
          console.log(`❌ ${provider.padEnd(10)} - Unavailable`);
          if (status.error) console.log(`   Error: ${status.error}`);
        }
        console.log('');
      } catch (error) {
        console.log(`❌ ${provider.padEnd(10)} - Error: ${error}`);
        console.log('');
      }
    }
  });

providerCmd
  .command('test <provider>')
  .description('Test a specific model provider')
  .option('-m, --model <model>', 'Model to test')
  .action(async (provider, options) => {
    try {
      console.log(`🧪 Testing Provider: ${provider}`);
      console.log('═'.repeat(30));
      
      const status = await ProviderChecker.getAvailableProvider([provider]);
      
      if (!status.available) {
        console.log(`❌ Provider ${provider} is not available`);
        if (status.error) console.log(`Error: ${status.error}`);
        return;
      }
      
      console.log(`✅ Provider ${provider} is available`);
      if (status.endpoint) console.log(`Endpoint: ${status.endpoint}`);
      if (status.models) {
        console.log(`Available models: ${status.models.length}`);
        status.models.forEach(model => console.log(`  - ${model}`));
      }
      
      // TODO: Add actual model testing with simple prompt
      console.log('\\n🧪 Model testing functionality coming soon...');
      
    } catch (error) {
      console.error(`💥 Provider test failed:`, error);
      process.exit(1);
    }
  });

// =============================================================================
// CONFIG COMMANDS
// =============================================================================
const configCmd = program
  .command('config')
  .description('Configuration management');

configCmd
  .command('init [name]')
  .description('Create a new configuration file')
  .option('-d, --dataset <name>', 'Default dataset')
  .option('-m, --model <name>', 'Default model')
  .option('--provider <provider>', 'Default provider')
  .action(async (name, options) => {
    const configName = name || 'experiment-config.json';
    
    console.log(`⚙️  Creating configuration: ${configName}`);
    
    const configManager = new ConfigManager();
    const updates: Partial<ExperimentConfig> = {};
    
    // Set default dataPath
    const dataset = options.dataset || 'dblp';
    updates.dataPath = `../data/processed_data/${dataset}`;
    
    if (options.dataset) updates.dataset = options.dataset;
    if (options.model) updates.modelName = options.model;
    if (options.provider) updates.modelProvider = options.provider;
    
    configManager.updateConfig(updates);
    configManager.saveToFile(configName);
    
    console.log(`✅ Configuration saved to: ${configName}`);
  });

configCmd
  .command('show [file]')
  .description('Show configuration (from file or defaults)')
  .action(async (file) => {
    const configManager = new ConfigManager();
    
    if (file) {
      console.log(`📁 Loading configuration from: ${file}`);
      configManager.loadFromFile(file);
    } else {
      console.log('📋 Default Configuration:');
    }
    
    configManager.printConfig();
  });

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Parse question range specification
 */
function parseQuestionRange(range: string): number[] {
  const indices: number[] = [];
  
  if (range.includes('-')) {
    // Range format: "1-10"
    const [start, end] = range.split('-').map(s => parseInt(s.trim()));
    for (let i = start; i <= end; i++) {
      indices.push(i - 1); // Convert to 0-based
    }
  } else if (range.includes(',')) {
    // List format: "1,3,5"
    const nums = range.split(',').map(s => parseInt(s.trim()));
    indices.push(...nums.map(n => n - 1)); // Convert to 0-based
  } else {
    // Single number: "5"
    indices.push(parseInt(range) - 1); // Convert to 0-based
  }
  
  return indices.filter(i => i >= 0); // Remove invalid indices
}

// =============================================================================
// HELP AND EXAMPLES
// =============================================================================

program
  .command('examples')
  .description('Show usage examples')
  .action(() => {
    console.log('📚 Graph-Counselor Usage Examples:');
    console.log('═'.repeat(40));
    console.log('');
    
    console.log('🔬 Run Experiments:');
    console.log('  graph-counselor experiment -d amazon -m qwen/qwen3-4b-thinking-2507 --reflection-strategy Reflexion');
    console.log('  graph-counselor exp --dataset dblp --model qwen/qwen3-4b-thinking-2507 --provider lmstudio');
    console.log('  graph-counselor experiment --config my-config.json --output results.jsonl');
    console.log('  graph-counselor exp -d biomedical --questions "1-5" --dry-run');
    console.log('');
    
    console.log('� Batch Experiments:');
    console.log('  graph-counselor batch --create-sample batch-config.json');
    console.log('  graph-counselor batch -c batch-config.json');
    console.log('  graph-counselor batch -c batch-config.json --parallel --max-concurrent 4');
    console.log('  graph-counselor batch -c batch-config.json --output-dir ./my-batch-results');
    console.log('');
    
    console.log('�📊 Evaluate Results:');
    console.log('  graph-counselor evaluate -f results.jsonl -m gpt-4 -d amazon');
    console.log('  graph-counselor eval -f results.jsonl -m llama-70b --llm-eval --llm-model gpt-4');
    console.log('  graph-counselor evaluate -f results.jsonl -m local-model --llm-eval --llm-base-url http://localhost:1234');
    console.log('');
    
    console.log('📚 Dataset Management:');
    console.log('  graph-counselor dataset list');
    console.log('  graph-counselor dataset info amazon');
    console.log('');
    
    console.log('🤖 Provider Management:');
    console.log('  graph-counselor provider list');
    console.log('  graph-counselor provider test lmstudio');
    console.log('');
    
    console.log('⚙️  Configuration:');
    console.log('  graph-counselor config init my-experiment.json --dataset amazon --model gpt-4');
    console.log('  graph-counselor config show my-experiment.json');
    console.log('');
  });

// =============================================================================
// MAIN EXECUTION
// =============================================================================

// Handle no arguments
if (process.argv.length <= 2) {
  program.help();
}

// Parse and execute
program.parse(process.argv);

export default program;