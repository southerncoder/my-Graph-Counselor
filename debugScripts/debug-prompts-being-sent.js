#!/usr/bin/env node

/**
 * Debug script to trace the actual prompts being sent to LM Studio
 */

import { LLMEvaluator } from '../dist/evaluation/llmEvaluator.js';

async function debugPromptsBeingSent() {
    console.log('🔍 Debugging the Actual Prompts Being Sent\n');
    
    try {
        // Test the exact configuration that fails
        const llmEvaluator = new LLMEvaluator(
            'mistralai_-_mistral-7b-instruct-v0.3',
            'http://localhost:1234/v1',
            undefined
        );
        
        console.log('✅ LLMEvaluator created with failing config');
        
        // Manually call evaluateSingle to see the actual prompts
        console.log('🔄 Testing manual evaluateSingle calls...\n');
        
        // Test case 1: What is the capital of France? Paris / Paris
        const prompt1 = `You are an expert evaluator. Please evaluate whether the following prediction correctly answers the question.

Question: What is the capital of France?
Reference Answer: Paris
Predicted Answer: Paris

Does the predicted answer correctly answer the question? Answer with 'yes' or 'no' only.`;

        console.log('📝 Prompt 1:');
        console.log(prompt1);
        console.log('');
        
        try {
            // Manually call the LM Studio API like the LLMEvaluator does
            const requestBody = {
                model: 'mistralai_-_mistral-7b-instruct-v0.3',
                messages: [
                    {
                        role: "user",
                        content: prompt1
                    }
                ],
                temperature: 0.01,
                max_tokens: 10
            };
            
            console.log('🔄 Sending manual API request...');
            
            const response = await fetch('http://localhost:1234/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                console.log('❌ API error:', response.status, errorText);
                return;
            }
            
            const data = await response.json();
            console.log('✅ API Response:');
            console.log(JSON.stringify(data, null, 2));
            
            // Check if choices exist
            if (!data.choices || data.choices.length === 0) {
                console.log('❌ No choices in response!');
            } else {
                console.log('✅ Response has choices:', data.choices.length);
                console.log('Choice content:', data.choices[0].message.content);
            }
            
        } catch (error) {
            console.error('❌ Manual API call failed:', error.message);
        }
        
    } catch (error) {
        console.error('❌ Debug failed:', error.message);
        console.error('Stack:', error.stack);
    }
}

// Run the debug
debugPromptsBeingSent();