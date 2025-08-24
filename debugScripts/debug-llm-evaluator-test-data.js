#!/usr/bin/env node

/**
 * Debug script to test LLMEvaluator with the exact same 3 records from test-evaluation-system
 */

import { LLMEvaluator } from '../dist/evaluation/llmEvaluator.js';

async function debugLLMEvaluatorWithTestData() {
    console.log('🔍 Testing LLMEvaluator with Exact Test Data\n');
    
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
        
        // Extract the data exactly like Evaluator does
        const testData = sampleData.slice(0, 3);
        const predictions = testData.map(item => item.model_answer);
        const references = testData.map(item => item.gt_answer);
        const questions = testData.map(item => item.question);
        
        console.log('📝 Test data:');
        console.log('Questions:', questions);
        console.log('Predictions:', predictions);
        console.log('References:', references);
        console.log('');
        
        // Create LLMEvaluator exactly like the test does
        const llmEvaluator = new LLMEvaluator(
            'mistralai_-_mistral-7b-instruct-v0.3',
            'http://localhost:1234/v1',
            undefined // No API key for LM Studio
        );
        
        console.log('✅ LLMEvaluator created');
        console.log('🔄 Calling evaluateWithLLM with batch size 2...\n');
        
        const result = await llmEvaluator.evaluateWithLLM(
            predictions,
            references,
            questions,
            2, // batchSize - same as test
            3  // maxRetries - same as test
        );
        
        console.log('✅ Success! Result:', result);
        
    } catch (error) {
        console.error('❌ LLMEvaluator failed:', error.message);
        console.error('Stack:', error.stack);
    }
}

// Run the debug
debugLLMEvaluatorWithTestData();