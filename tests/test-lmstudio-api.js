#!/usr/bin/env node

/**
 * Test script to check LM Studio API response format
 */

async function testLMStudioAPI() {
  console.log('🔍 Testing LM Studio API response format...\n');
  
  try {
    // Test 1: List models
    console.log('📋 Testing /models endpoint:');
    const modelsResponse = await fetch('http://localhost:1234/v1/models');
    if (!modelsResponse.ok) {
      throw new Error(`Models endpoint failed: ${modelsResponse.status}`);
    }
    const modelsData = await modelsResponse.json();
    console.log('Models Response:', JSON.stringify(modelsData, null, 2));
    console.log('');
    
    // Test 2: Chat completion
    console.log('💬 Testing /chat/completions endpoint:');
    
    // Use the first available model
    const modelToUse = modelsData.data?.[0]?.id || 'local-model';
    console.log(`Using model: ${modelToUse}`);
    
    const chatRequest = {
      model: modelToUse,
      messages: [
        { role: 'user', content: 'Just say "test"' }
      ],
      max_tokens: 50,
      temperature: 0.1
    };
    
    console.log('Request:', JSON.stringify(chatRequest, null, 2));
    
    const chatResponse = await fetch('http://localhost:1234/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(chatRequest)
    });
    
    if (!chatResponse.ok) {
      const errorText = await chatResponse.text();
      throw new Error(`Chat endpoint failed (${chatResponse.status}): ${errorText}`);
    }
    
    const chatData = await chatResponse.json();
    console.log('Chat Response:', JSON.stringify(chatData, null, 2));
    
    // Analyze the response structure
    console.log('\n🔍 Response Analysis:');
    console.log(`- Has choices array: ${!!chatData.choices}`);
    console.log(`- Choices length: ${chatData.choices?.length || 0}`);
    if (chatData.choices && chatData.choices.length > 0) {
      console.log(`- First choice structure: ${JSON.stringify(Object.keys(chatData.choices[0]))}`);
      console.log(`- Has message: ${!!chatData.choices[0].message}`);
      console.log(`- Message content: "${chatData.choices[0].message?.content}"`);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Full error:', error);
  }
}

testLMStudioAPI();