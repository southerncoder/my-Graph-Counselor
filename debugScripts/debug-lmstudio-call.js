#!/usr/bin/env node

/**
 * Debug LM Studio API call with the specific model that's failing
 */

async function debugLMStudioCall() {
  console.log('🔍 Debugging LM Studio API call with qwen/qwen3-14b...\n');
  
  try {
    const request = {
      model: 'qwen/qwen3-14b',
      messages: [
        { role: 'user', content: 'Rate this answer on a scale of 1-5: Paris' }
      ],
      max_tokens: 50,
      temperature: 0.01
    };
    
    console.log('📤 Request:');
    console.log(JSON.stringify(request, null, 2));
    console.log('');
    
    const response = await fetch('http://localhost:1234/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(request)
    });
    
    console.log(`📥 Response Status: ${response.status} ${response.statusText}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.log('❌ Error Response:');
      console.log(errorText);
      return;
    }
    
    const data = await response.json();
    console.log('✅ Response Data:');
    console.log(JSON.stringify(data, null, 2));
    
    // Check the response structure
    console.log('\n🔍 Response Analysis:');
    console.log(`- Has choices: ${!!data.choices}`);
    console.log(`- Choices length: ${data.choices?.length || 0}`);
    if (data.choices && data.choices.length > 0) {
      const choice = data.choices[0];
      console.log(`- Choice keys: ${JSON.stringify(Object.keys(choice))}`);
      console.log(`- Message keys: ${JSON.stringify(Object.keys(choice.message || {}))}`);
      console.log(`- Content: "${choice.message?.content}"`);
      console.log(`- Reasoning content: "${choice.message?.reasoning_content}"`);
      console.log(`- Finish reason: "${choice.finish_reason}"`);
    }
    
  } catch (error) {
    console.error('❌ Request failed:', error.message);
  }
}

debugLMStudioCall();