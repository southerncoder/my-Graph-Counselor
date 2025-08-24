#!/usr/bin/env node

/**
 * Debug script for LLM evaluation with LM Studio
 * This script tests the exact LLM evaluation prompt that's failing
 */

import { ProviderChecker } from '../dist/utils/providerChecker.js';
import { ModelManager } from '../dist/models/modelManager.js';

async function debugLLMEvaluation() {
    console.log('🔍 Debugging LLM Evaluation with LM Studio\n');
    
    try {
        // Check LM Studio availability
        const status = await ProviderChecker.checkLMStudio();
        
        if (!status.available) {
            console.log('❌ LM Studio not available, cannot debug');
            return;
        }
        
        console.log('✅ LM Studio available');
        console.log('📋 Available models:', status.models.join(', '));
        
        // Find a suitable chat model
        const chatModels = status.models.filter(model => 
            !model.includes('embed') && 
            !model.includes('rerank') &&
            !model.includes('thinking')
        );
        
        if (chatModels.length === 0) {
            console.log('❌ No suitable chat models found');
            return;
        }
        
        const selectedModel = chatModels[0];
        console.log(`🎯 Using model: ${selectedModel}\n`);
        
        // Create model manager with proper configuration
        const modelManager = new ModelManager({
            provider: 'lmstudio',
            model: selectedModel,
            baseUrl: 'http://localhost:1234/v1',
            apiKey: 'lm-studio',
            temperature: 0.1,
            maxTokens: 10
        });
        
        // Create the exact LLM evaluation prompt that's failing
        const evaluationPrompt = `Please evaluate the following question-answer pair:

Question: What are the main features of Amazon products?
Predicted Answer: price, title, description, brand
Ground Truth Answer: price, title, description, brand

Rate the answer on a scale of 1-5 where:
1 = Completely wrong
2 = Mostly wrong with some relevant information
3 = Partially correct
4 = Mostly correct with minor issues
5 = Completely correct

Provide only the numerical score (1-5) as your response.`;

        console.log('📝 Evaluation prompt:');
        console.log(evaluationPrompt);
        console.log('\n🔄 Sending request to LM Studio...\n');
        
        try {
            const response = await modelManager.generateResponse(evaluationPrompt, {
                temperature: 0.01,
                maxTokens: 10
            });
            console.log('✅ Response received:');
            console.log('Response object:', JSON.stringify(response, null, 2));
            console.log('Response content:', response);
            
        } catch (error) {
            console.log('❌ Error details:');
            console.log('Error message:', error.message);
            console.log('Error stack:', error.stack);
            
            // Try to make a direct API call to see what's happening
            console.log('\n🔄 Trying direct API call...\n');
            
            const requestBody = {
                model: selectedModel,
                messages: [
                    {
                        role: "user",
                        content: evaluationPrompt
                    }
                ],
                temperature: 0.1,
                max_tokens: 10
            };
            
            console.log('Request body:', JSON.stringify(requestBody, null, 2));
            
            const response = await fetch('http://localhost:1234/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });
            
            const rawResponse = await response.text();
            console.log('Raw API response:', rawResponse);
            
            try {
                const jsonResponse = JSON.parse(rawResponse);
                console.log('Parsed API response:', JSON.stringify(jsonResponse, null, 2));
            } catch (parseError) {
                console.log('Failed to parse response as JSON:', parseError.message);
            }
        }
        
    } catch (error) {
        console.error('❌ Debug failed:', error);
        console.error('Stack trace:', error.stack);
    }
}

// Run the debug
debugLLMEvaluation();