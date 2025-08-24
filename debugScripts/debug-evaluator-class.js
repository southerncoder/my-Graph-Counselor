#!/usr/bin/env node

/**
 * Debug script to test the Evaluator class directly (not just LLMEvaluator)
 */

import { Evaluator } from '../dist/evaluation/evaluator.js';

async function debugEvaluatorClass() {
    console.log('🔍 Testing Evaluator Class Directly\n');
    
    try {
        // Exact same data from test-evaluation-system.js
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
            }
        ];
        
        // Exact same config as test-evaluation-system.js
        let llmConfig = {
            compute_exact_match: true,
            compute_llm_eval: true,
            batch_size: 2,
            llm_eval_model: 'mistralai_-_mistral-7b-instruct-v0.3',
            llm_eval_base_url: 'http://localhost:1234/v1'
            // llm_eval_api_key is undefined (no API key for LM Studio)
        };
        
        console.log('📝 Config:', llmConfig);
        console.log('📝 Data length:', sampleData.length);
        console.log('');
        
        const evaluator = new Evaluator(llmConfig);
        console.log('✅ Evaluator created');
        
        console.log('🔄 Calling evaluator.evaluate...\n');
        
        const report = await evaluator.evaluate(
            sampleData.slice(0, 3), // Use same slice as test
            'test-model-llm',
            'graph_agent',
            'test-dataset'
        );
        
        console.log('✅ Success! Report:');
        console.log('   LLM Score:', report.llm_eval_score);
        console.log('   Exact Match:', report.exact_match_score);
        
    } catch (error) {
        console.error('❌ Evaluator failed:', error.message);
        console.error('Stack:', error.stack);
    }
}

// Run the debug
debugEvaluatorClass();