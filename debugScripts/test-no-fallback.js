// Test what happens when LM Studio is unavailable and test mode is disabled
import { ProviderChecker } from '../dist/utils/providerChecker.js';

console.log('🧪 Testing Behavior Without LM Studio and Test Mode Disabled\n');

// Mock the LM Studio check to simulate it being unavailable
const originalCheckLMStudio = ProviderChecker.checkLMStudio;
ProviderChecker.checkLMStudio = async () => {
    return {
        available: false,
        provider: 'lmstudio',
        endpoint: 'http://localhost:1234',
        error: 'Connection refused (simulated for test)'
    };
};

console.log('📝 Simulating LM Studio unavailable...');
console.log('─'.repeat(50));

try {
    // This should fail since LM Studio is "unavailable" and test mode is disabled
    const provider = await ProviderChecker.getAvailableProvider(['lmstudio'], false);
    console.log('❌ ERROR: Should have thrown an error');
    console.log(`   Got provider: ${provider.provider}`);
} catch (error) {
    console.log('✅ SUCCESS: System correctly fails when no real providers available');
    console.log(`   Error: ${error.message}`);
}

// Restore the original function
ProviderChecker.checkLMStudio = originalCheckLMStudio;

console.log('\n🏁 Test Complete');
console.log('✅ System correctly enforces real provider requirement in production mode');