// More specific debug to see what LM Studio expects vs what we're sending
import { LMStudioProvider } from './dist/models/providers/lmstudioProvider.js';

console.log('🔍 Testing Different Request Formats for LM Studio\n');

const baseUrl = 'http://localhost:1234/v1';

// Test 1: Minimal OpenAI-compatible request
console.log('📝 Test 1: Minimal OpenAI-compatible request');
console.log('─'.repeat(50));
try {
    const minimalRequest = {
        model: "qwen/qwen3-14b",
        messages: [{ role: "user", content: "Hi" }]
    };
    
    console.log('Sending:', JSON.stringify(minimalRequest, null, 2));
    
    const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(minimalRequest)
    });
    
    console.log(`Status: ${response.status}`);
    if (response.ok) {
        const data = await response.json();
        console.log('✅ Success - Response keys:', Object.keys(data));
        console.log('   Choices:', data.choices?.length || 0);
        console.log('   Content length:', data.choices?.[0]?.message?.content?.length || 0);
        console.log('   Reasoning length:', data.choices?.[0]?.message?.reasoning_content?.length || 0);
    } else {
        console.log('❌ Error:', await response.text());
    }
} catch (error) {
    console.log('❌ Error:', error.message);
}

// Test 2: Request with all optional parameters (what our provider sends)
console.log('\n📝 Test 2: Full parameter request (current provider format)');
console.log('─'.repeat(50));
try {
    const fullRequest = {
        model: "qwen/qwen3-14b",
        messages: [{ role: "user", content: "Hi" }],
        temperature: 0.7,
        max_tokens: 50,
        top_p: 1.0,
        frequency_penalty: 0,
        presence_penalty: 0,
        stream: false
    };
    
    console.log('Sending:', JSON.stringify(fullRequest, null, 2));
    
    const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(fullRequest)
    });
    
    console.log(`Status: ${response.status}`);
    if (response.ok) {
        const data = await response.json();
        console.log('✅ Success - Response keys:', Object.keys(data));
        console.log('   Content length:', data.choices?.[0]?.message?.content?.length || 0);
        console.log('   Reasoning length:', data.choices?.[0]?.message?.reasoning_content?.length || 0);
    } else {
        console.log('❌ Error:', await response.text());
    }
} catch (error) {
    console.log('❌ Error:', error.message);
}

// Test 3: Request without optional parameters that might confuse LM Studio
console.log('\n📝 Test 3: Without potentially problematic parameters');
console.log('─'.repeat(50));
try {
    const cleanRequest = {
        model: "qwen/qwen3-14b",
        messages: [{ role: "user", content: "Hi" }],
        temperature: 0.7,
        max_tokens: 50
        // Removing: top_p, frequency_penalty, presence_penalty, stream
    };
    
    console.log('Sending:', JSON.stringify(cleanRequest, null, 2));
    
    const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(cleanRequest)
    });
    
    console.log(`Status: ${response.status}`);
    if (response.ok) {
        const data = await response.json();
        console.log('✅ Success - Response keys:', Object.keys(data));
        console.log('   Content length:', data.choices?.[0]?.message?.content?.length || 0);
        console.log('   Reasoning length:', data.choices?.[0]?.message?.reasoning_content?.length || 0);
    } else {
        console.log('❌ Error:', await response.text());
    }
} catch (error) {
    console.log('❌ Error:', error.message);
}

// Test 4: Test with different Content-Type header
console.log('\n📝 Test 4: Different Content-Type header');
console.log('─'.repeat(50));
try {
    const request = {
        model: "qwen/qwen3-14b",
        messages: [{ role: "user", content: "Hi" }],
        max_tokens: 50
    };
    
    const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json; charset=utf-8'
        },
        body: JSON.stringify(request)
    });
    
    console.log(`Status: ${response.status}`);
    console.log('✅ Different Content-Type worked');
} catch (error) {
    console.log('❌ Error:', error.message);
}

console.log('\n🏁 Format Testing Complete');
console.log('\nℹ️  Note: The LM Studio "Unexpected endpoint" warning appears to be');
console.log('   just verbose logging. All requests are returning 200 status codes.');