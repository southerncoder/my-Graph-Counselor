#!/usr/bin/env node

/**
 * Debug script to test the exact same call that's failing in LLMEvaluator
 */

import { LLMEvaluator } from '../dist/evaluation/llmEvaluator.js';

async function debugLLMEvaluatorCall() {
    console.log('🔍 Testing LLMEvaluator Direct Call\n');
    
    try {
        // Create LLMEvaluator exactly like the test does
        const llmEvaluator = new LLMEvaluator(
            'mistralai_-_mistral-7b-instruct-v0.3',
            'http://localhost:1234/v1',
            undefined // No API key for LM Studio
        );
        
        console.log('✅ LLMEvaluator created');
        
        // Test with the exact same data that's failing
        const predictions = ['price, title, description, brand'];
        const references = ['price, title, description, brand'];
        const questions = ['What are the main features of Amazon products?'];
        
        console.log('🔄 Calling evaluateWithLLM...\n');
        
        const result = await llmEvaluator.evaluateWithLLM(
            predictions,
            references,
            questions,
            2, // batchSize
            3  // maxRetries
        );
        
        console.log('✅ Success! Result:', result);
        
    } catch (error) {
        console.error('❌ LLMEvaluator failed:', error.message);
        console.error('Stack:', error.stack);
    }
}

// Run the debug
debugLLMEvaluatorCall();