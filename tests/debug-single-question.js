#!/usr/bin/env node

/**
 * Debug script to test a single question with the agent
 */

import { ExperimentRunner } from '../dist/runner/experimentRunner.js';

async function debugSingleQuestion() {
  console.log('🔍 Debug Single Question Test');

  try {
    // Create runner with basic config
    const config = {
      // Dataset configuration
      dataset: 'amazon',
      dataPath: '../data/processed_data/amazon',
      graphPath: '',
      savePath: '../debugScripts/temp-debug/debug-results.jsonl',
      savePathFirst: '../debugScripts/temp-debug/debug-first.jsonl',
      
      // Model configuration
      modelProvider: 'lmstudio',
      modelName: 'qwen/qwen3-4b-thinking-2507',
      evalModelName: 'qwen/qwen3-4b-thinking-2507',
      reflectModelName: 'qwen/qwen3-4b-thinking-2507',
      apiUrl: '',
      openaiApiKey: '',
      
      // Experiment parameters
      maxSteps: 5,
      maxReflections: 0,
      zeroShot: false,
      reflexionStrategy: 'None',
      compoundStrategy: 'None',
      judgeCorrect: 'groundtruth',
      reflectPrompt: 'base',
      
      // Embedding configuration
      embedderName: 'sentence-transformers/all-MiniLM-L6-v2',
      embedCache: false,
      embedCacheDir: '',
      faissGpu: false,
      
      // Logging
      logsDir: '../debugScripts/temp-debug/logs'
    };

    console.log('⚙️ Creating experiment runner...');
    const runner = new ExperimentRunner(config);
    
    console.log('🔧 Initializing runner...');
    await runner.initialize();
    
    console.log('🤖 Creating agent...');
    const agent = runner.createAgent();

    // Test single question
    const question = "Could you specify the brand of Dolica DC-BP511 1400mAh Canon Battery?";
    const expected = "Dolica";
    
    console.log(`\n📝 Testing question: ${question}`);
    console.log(`🎯 Expected answer: ${expected}`);
    
    const result = await agent.run(question);
    
    console.log(`\n📋 Result:`);
    console.log(`   Answer: ${result.answer}`);
    console.log(`   Correct: ${result.answer === expected}`);
    console.log(`   Steps: ${result.reasoning.length}`);
    
    console.log(`\n🔍 Reasoning steps:`);
    result.reasoning.forEach((step, i) => {
      console.log(`   ${i + 1}. Thought: ${step.thought}`);
      console.log(`      Action: ${step.action.type}[${step.action.args.join(', ')}]`);
      console.log(`      Observation: ${step.observation}`);
    });

  } catch (error) {
    console.error('❌ Error during test:', error);
    
    // Try to get the reasoning steps that were completed before the error
    try {
      const reasoning = agent.getReasoning();
      if (reasoning.length > 0) {
        console.log(`\n🔍 Completed steps before error:`);
        reasoning.forEach((step, i) => {
          console.log(`   ${i + 1}. Thought: ${step.thought}`);
          console.log(`      Action: ${step.action.type}[${step.action.args.join(', ')}]`);
          console.log(`      Observation: ${step.observation}`);
        });
      }
    } catch (e) {
      // Ignore
    }
  }
}

debugSingleQuestion().catch(console.error);