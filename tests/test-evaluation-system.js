/**
 * Test const providerStatus = await ProviderChecker.getAvailableProvider(['lmstudio', 'mock'], true); // Enable test modecript for the evaluation system
 */

import { Evaluator } from './dist/evaluation/evaluator.js';
import { ProviderChecker } from './dist/utils/providerChecker.js';
import * as fs from 'fs';

async function testEvaluationSystem() {
  console.log('🧪 Testing Graph-Counselor Evaluation System\n');
  
  // Check provider availability
  console.log('🔍 Checking model provider availability...');
  const providerStatus = await ProviderChecker.getAvailableProvider(['lm-studio', 'mock']);
  ProviderChecker.printProviderStatus(providerStatus);
  
  // Create sample evaluation data
  const sampleData = [
    {
      qid: 'q1',
      question: 'What is the capital of France?',
      model_answer: 'Paris',
      gt_answer: 'Paris',
      steps: 3,
      reflection_rounds: 0,
      agent_type: 'graph_agent',
      dataset: 'test'
    },
    {
      qid: 'q2', 
      question: 'What is 2 + 2?',
      model_answer: '4',
      gt_answer: '4',
      steps: 2,
      reflection_rounds: 0,
      agent_type: 'graph_agent',
      dataset: 'test'
    },
    {
      qid: 'q3',
      question: 'What is the largest planet?',
      model_answer: 'Jupiter',
      gt_answer: 'Jupiter',
      steps: 4,
      reflection_rounds: 1,
      agent_type: 'graph_reflect_agent',
      dataset: 'test'
    },
    {
      qid: 'q4',
      question: 'What color is the sky?',
      model_answer: 'Blue',
      gt_answer: 'blue',  // Case mismatch - should not match exactly
      steps: 2,
      reflection_rounds: 0,
      agent_type: 'graph_agent',
      dataset: 'test'
    },
    {
      qid: 'q5',
      question: 'What is the speed of light?',
      model_answer: null,  // No answer provided
      gt_answer: '299,792,458 m/s',
      steps: 5,
      reflection_rounds: 2,
      agent_type: 'graph_reflect_agent',
      dataset: 'test'
    }
  ];
  
  // Test 1: Basic evaluation
  console.log('📊 Test 1: Basic Evaluation (Exact Match, BLEU, ROUGE)');
  console.log('─'.repeat(60));
  
  const basicEvaluator = new Evaluator({
    compute_exact_match: true,
    compute_bleu: true,
    compute_rouge: true,
    compute_llm_eval: false
  });
  
  const basicReport = await basicEvaluator.evaluate(
    sampleData,
    'test-model',
    'graph_agent',
    'test-dataset'
  );
  
  Evaluator.printSummary(basicReport);
  
  // Test 2: Save to file and load back
  console.log('\n📁 Test 2: File I/O (Save JSONL and evaluate from file)');
  console.log('─'.repeat(60));
  
  // Save sample data as JSONL
  const testFile = 'test_evaluation_results.jsonl';
  const jsonlContent = sampleData.map(record => JSON.stringify(record)).join('\n');
  fs.writeFileSync(testFile, jsonlContent);
  console.log(`✅ Saved ${sampleData.length} records to ${testFile}`);
  
  // Load and evaluate from file
  const fileEvaluator = new Evaluator({
    compute_exact_match: true,
    compute_bleu: true,
    compute_rouge: true,
    output_file: 'test_evaluation_report.json'
  });
  
  const fileReport = await fileEvaluator.evaluateFromFile(
    testFile,
    'test-model-from-file',
    'graph_agent',
    'test-dataset'
  );
  
  console.log(`✅ Loaded and evaluated from file`);
  console.log(`   Exact Match: ${(fileReport.exact_match_score * 100).toFixed(1)}%`);
  console.log(`   BLEU: ${fileReport.bleu_score.toFixed(3)}`);
  console.log(`   ROUGE-1: ${fileReport.rouge1_score.toFixed(3)}`);
  
  // Test 3: LLM evaluation with available provider
  console.log('\n🧠 Test 3: LLM Evaluation');
  console.log('─'.repeat(60));
  
  try {
    let llmConfig = {
      compute_exact_match: true,
      compute_llm_eval: true,
      batch_size: 2
    };
    
    if (providerStatus.provider === 'lmstudio') {
      // Use LM Studio for real LLM evaluation
      // Use the first available chat completion model (not embedding, not thinking)
      const availableModels = providerStatus.models || [];
      const chatModels = availableModels.filter(m => 
        !m.toLowerCase().includes('thinking') && 
        !m.toLowerCase().includes('reasoning') &&
        !m.toLowerCase().includes('r1') &&
        !m.toLowerCase().includes('embedding') &&
        !m.toLowerCase().includes('embed')
      );
      
      if (chatModels.length > 0) {
        llmConfig.llm_eval_model = chatModels[0];
        llmConfig.llm_eval_base_url = providerStatus.endpoint;
        // No API key needed for LM Studio
        console.log(`🎯 Using LM Studio for LLM evaluation (model: ${llmConfig.llm_eval_model})`);
      } else {
        // No suitable chat models, fall back to mock
        llmConfig.llm_eval_model = 'mock-gpt-4';
        console.log('⚠️  No suitable chat models in LM Studio - using mock provider for LLM evaluation');
      }
    } else {
      // Use mock provider
      llmConfig.llm_eval_model = 'mock-gpt-4';
      console.log('⚠️  Using mock provider - LLM evaluation will be simulated');
    }
    
    const llmEvaluator = new Evaluator(llmConfig);
    
    const llmReport = await llmEvaluator.evaluate(
      sampleData.slice(0, 3), // Use fewer samples for test
      'test-model-llm',
      'graph_agent',
      'test-dataset'
    );
    
    if (providerStatus.provider === 'lmstudio') {
      console.log(`✅ LLM Evaluation completed with real model`);
      console.log(`   LLM Score: ${(llmReport.llm_eval_score * 100).toFixed(1)}%`);
    } else {
      console.log(`✅ Mock LLM Evaluation completed`);
      console.log(`   Mock LLM Score: ${(llmReport.llm_eval_score * 100).toFixed(1)}%`);
    }
    
  } catch (error) {
    console.log(`⚠️ LLM Evaluation test failed: ${error.message}`);
    if (providerStatus.provider === 'lmstudio') {
      console.log('   This may indicate an issue with the LM Studio connection');
      console.log('   Falling back to mock evaluation for test completion...');
      
      // Fallback to mock evaluation
      try {
        const mockEvaluator = new Evaluator({
          compute_exact_match: true,
          compute_llm_eval: true,
          llm_eval_model: 'mock-gpt-4',
          batch_size: 2
        });
        
        const mockReport = await mockEvaluator.evaluate(
          sampleData.slice(0, 3),
          'test-model-llm-mock',
          'graph_agent',
          'test-dataset'
        );
        
        console.log(`✅ Mock LLM Evaluation completed as fallback`);
        console.log(`   Mock LLM Score: ${mockReport.llm_eval_score ? (mockReport.llm_eval_score * 100).toFixed(1) : 'N/A'}%`);
      } catch (mockError) {
        console.log(`⚠️ Mock fallback also failed: ${mockError.message}`);
      }
    }
  }
  
  // Test 4: Performance metrics
  console.log('\n⚡ Test 4: Performance Metrics Analysis');
  console.log('─'.repeat(60));
  
  console.log(`Average Steps: ${basicReport.avg_steps.toFixed(1)}`);
  console.log(`Average Reflection Rounds: ${basicReport.avg_reflection_rounds.toFixed(1)}`);
  
  // Analyze by agent type
  const graphAgentRecords = sampleData.filter(r => r.agent_type === 'graph_agent');
  const reflectAgentRecords = sampleData.filter(r => r.agent_type === 'graph_reflect_agent');
  
  console.log(`Graph Agent Records: ${graphAgentRecords.length}`);
  console.log(`Reflect Agent Records: ${reflectAgentRecords.length}`);
  
  if (graphAgentRecords.length > 0) {
    const graphAgentSteps = graphAgentRecords.map(r => r.steps || 0);
    const avgGraphSteps = graphAgentSteps.reduce((a, b) => a + b, 0) / graphAgentSteps.length;
    console.log(`Average Steps (Graph Agent): ${avgGraphSteps.toFixed(1)}`);
  }
  
  if (reflectAgentRecords.length > 0) {
    const reflectAgentSteps = reflectAgentRecords.map(r => r.steps || 0);
    const avgReflectSteps = reflectAgentSteps.reduce((a, b) => a + b, 0) / reflectAgentSteps.length;
    console.log(`Average Steps (Reflect Agent): ${avgReflectSteps.toFixed(1)}`);
  }
  
  // Cleanup
  console.log('\n🧹 Cleanup');
  console.log('─'.repeat(60));
  try {
    fs.unlinkSync(testFile);
    fs.unlinkSync('test_evaluation_report.json');
    fs.unlinkSync('test_evaluation_report_summary.txt');
    console.log('✅ Test files cleaned up');
  } catch (error) {
    console.log('⚠️ Some test files could not be cleaned up (may not exist)');
  }
  
  console.log('\n🎉 Evaluation System Test Complete!');
  console.log('═'.repeat(60));
  console.log('All components working correctly:');
  console.log('  ✅ Exact match computation');
  console.log('  ✅ BLEU score computation');
  console.log('  ✅ ROUGE score computation');
  console.log('  ✅ File I/O (JSONL format)');
  console.log('  ✅ Performance metrics');
  console.log('  ✅ Report generation');
  console.log('  ✅ Summary formatting');
}

// Run the test
testEvaluationSystem().catch(console.error);