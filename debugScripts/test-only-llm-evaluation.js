#!/usr/bin/env node

/**
 * Test only the LLM evaluation part from test-evaluation-system.js
 */

import { Evaluator } from '../dist/evaluation/evaluator.js';
import { ProviderChecker } from '../dist/utils/providerChecker.js';

async function testOnlyLLMEvaluation() {
    console.log('🧠 Testing Only LLM Evaluation Part\n');
    
    try {
        // Check provider status like the test does
        const providerStatus = await ProviderChecker.getAvailableProvider(['lm-studio', 'mock']);
        console.log('🔍 Provider status:', providerStatus.provider);
        
        // Create sample data exactly like test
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
        
        // Configuration exactly like test-evaluation-system.js
        let llmConfig = {
            compute_exact_match: true,
            compute_llm_eval: true,
            batch_size: 2
        };
        
        if (providerStatus.provider === 'lmstudio') {
            // Filter models exactly like the test does
            const availableModels = providerStatus.models || [];
            const chatModels = availableModels.filter(m => 
                !m.toLowerCase().includes('thinking') && 
                !m.toLowerCase().includes('reasoning') &&
                !m.toLowerCase().includes('r1') &&
                !m.toLowerCase().includes('embedding') &&
                !m.toLowerCase().includes('embed')
            );
            
            console.log('📋 All models:', availableModels);
            console.log('📋 Chat models:', chatModels);
            
            if (chatModels.length > 0) {
                llmConfig.llm_eval_model = chatModels[0];
                llmConfig.llm_eval_base_url = providerStatus.endpoint;
                console.log(`🎯 Using LM Studio for LLM evaluation (model: ${llmConfig.llm_eval_model})`);
            } else {
                console.log('❌ No suitable chat models found');
                return;
            }
        } else {
            console.log('❌ LM Studio not available');
            return;
        }
        
        console.log('🔄 Creating Evaluator...');
        const llmEvaluator = new Evaluator(llmConfig);
        
        console.log('🔄 Starting evaluation...');
        const llmReport = await llmEvaluator.evaluate(
            sampleData.slice(0, 3),
            'test-model-llm',
            'graph_agent',
            'test-dataset'
        );
        
        console.log('✅ LLM Evaluation completed with real model');
        console.log(`   LLM Score: ${(llmReport.llm_eval_score * 100).toFixed(1)}%`);
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        console.error('Stack:', error.stack);
    }
}

// Run the test
testOnlyLLMEvaluation();