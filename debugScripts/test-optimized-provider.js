// Test the optimized LM Studio provider
import { LMStudioProvider } from './dist/models/providers/lmstudioProvider.js';

console.log('🧪 Testing Optimized LM Studio Provider\n');

const lmStudio = new LMStudioProvider({
    baseUrl: 'http://localhost:1234/v1'
});

console.log('🔍 Testing with different models...\n');

// Test with a few different models to see behavior differences
const testModels = [
    'qwen/qwen3-14b',           // Chat model
    'qwen/qwen3-4b-thinking-2507', // Thinking model
    'mistralai_-_mistral-7b-instruct-v0.3' // Another chat model
];

for (const modelName of testModels) {
    console.log(`📝 Testing ${modelName}`);
    console.log('─'.repeat(50));
    
    try {
        const response = await lmStudio.generateResponse(
            'Respond with exactly: "Hello from [model name]"', 
            { 
                model: modelName,
                maxTokens: 20,
                temperature: 0.1
            }
        );
        
        console.log('✅ Success!');
        console.log(`   Content: "${response.content}"`);
        console.log(`   Length: ${response.content.length} chars`);
        console.log(`   Tokens: ${response.usage.completionTokens}`);
        console.log(`   Provider: ${response.provider}`);
    } catch (error) {
        console.log('❌ Error:', error.message);
    }
    
    console.log(''); // blank line
}

console.log('🏁 Testing Complete');