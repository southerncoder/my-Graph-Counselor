#!/usr/bin/env node

/**
 * Debug script to check what ProviderChecker returns vs hardcoded values
 */

import { ProviderChecker } from '../dist/utils/providerChecker.js';
import { LLMEvaluator } from '../dist/evaluation/llmEvaluator.js';

async function debugProviderCheckerEndpoint() {
    console.log('🔍 Debugging ProviderChecker Endpoint\n');
    
    try {
        // Get provider status like the test does
        const providerStatus = await ProviderChecker.getAvailableProvider(['lm-studio', 'mock']);
        
        console.log('📋 Provider status:', JSON.stringify(providerStatus, null, 2));
        console.log('');
        
        if (providerStatus.provider === 'lmstudio') {
            const endpoint = providerStatus.endpoint;
            console.log(`🎯 ProviderChecker endpoint: "${endpoint}"`);
            console.log(`🎯 Hardcoded endpoint: "http://localhost:1234/v1"`);
            console.log('');
            
            // Test with ProviderChecker endpoint
            console.log('🔄 Testing with ProviderChecker endpoint...');
            const llmEvaluator1 = new LLMEvaluator(
                'mistralai_-_mistral-7b-instruct-v0.3',
                endpoint,
                undefined
            );
            
            try {
                const result1 = await llmEvaluator1.evaluateWithLLM(
                    ['Paris'],
                    ['Paris'], 
                    ['What is the capital of France?'],
                    1, 3
                );
                console.log('✅ ProviderChecker endpoint works:', result1);
            } catch (error) {
                console.error('❌ ProviderChecker endpoint failed:', error.message);
            }
            
            // Test with hardcoded endpoint
            console.log('\n🔄 Testing with hardcoded endpoint...');
            const llmEvaluator2 = new LLMEvaluator(
                'mistralai_-_mistral-7b-instruct-v0.3',
                'http://localhost:1234/v1',
                undefined
            );
            
            try {
                const result2 = await llmEvaluator2.evaluateWithLLM(
                    ['Paris'],
                    ['Paris'], 
                    ['What is the capital of France?'],
                    1, 3
                );
                console.log('✅ Hardcoded endpoint works:', result2);
            } catch (error) {
                console.error('❌ Hardcoded endpoint failed:', error.message);
            }
        }
        
    } catch (error) {
        console.error('❌ Debug failed:', error.message);
        console.error('Stack:', error.stack);
    }
}

// Run the debug
debugProviderCheckerEndpoint();