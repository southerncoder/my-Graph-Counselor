#!/usr/bin/env node

/**
 * Debug script to test concurrent requests to LM Studio
 */

import { LLMEvaluator } from '../dist/evaluation/llmEvaluator.js';

async function debugConcurrentRequests() {
    console.log('🔍 Testing Concurrent Requests to LM Studio\n');
    
    try {
        const llmEvaluator = new LLMEvaluator(
            'mistralai_-_mistral-7b-instruct-v0.3',
            'http://localhost:1234/v1',
            undefined
        );
        
        console.log('✅ LLMEvaluator created');
        console.log('🔄 Testing 2 concurrent requests (batch size 2)...\n');
        
        // Create 2 evaluation requests like the failing batch
        const requests = [
            {
                question: 'What is the capital of France?',
                prediction: 'Paris',
                reference: 'Paris'
            },
            {
                question: 'What is 2 + 2?',
                prediction: '4',
                reference: '4'
            }
        ];
        
        // Test concurrent requests using Promise.all like the LLMEvaluator does
        const evalPrompt = `You are an expert evaluator. Please evaluate whether the following prediction correctly answers the question.

Question: {question}
Reference Answer: {reference}
Predicted Answer: {prediction}

Does the predicted answer correctly answer the question? Answer with 'yes' or 'no' only.`;

        const promises = requests.map(async (req, index) => {
            console.log(`🔄 Starting request ${index + 1}: ${req.question}`);
            
            const prompt = evalPrompt
                .replace('{question}', req.question)
                .replace('{prediction}', req.prediction)
                .replace('{reference}', req.reference);
            
            try {
                const response = await llmEvaluator.modelManager.generateResponse(prompt, {
                    temperature: 0.01,
                    maxTokens: 10
                });
                
                console.log(`✅ Request ${index + 1} completed: "${response.content}"`);
                return response.content;
                
            } catch (error) {
                console.error(`❌ Request ${index + 1} failed:`, error.message);
                throw error;
            }
        });
        
        try {
            const results = await Promise.all(promises);
            console.log('\n✅ All concurrent requests completed successfully');
            console.log('Results:', results);
            
        } catch (error) {
            console.error('\n❌ Concurrent requests failed:', error.message);
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        console.error('Stack:', error.stack);
    }
}

// Run the debug
debugConcurrentRequests();