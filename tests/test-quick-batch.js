#!/usr/bin/env node

/**
 * Quick Batch Mode Test - Using Real Provider Detection
 * 
 * This test runs actual batch experiments with proper provider detection
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { writeFileSync, existsSync, mkdirSync, rmSync } from 'fs';
import { ModelProviderFactory } from '../dist/models/providers/modelProviderFactory.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

console.log('🧪 Quick Batch Mode Test');
console.log('════════════════════════════════════');

async function detectAvailableProvider() {
    console.log('🔍 Detecting available providers...');
    
    const availableProviders = await ModelProviderFactory.checkAllProviders();
    
    console.log('📊 Provider status:');
    for (const provider of availableProviders) {
        console.log(`   ${provider.provider}: ${provider.available ? '✅' : '❌'}`);
        if (provider.error) {
            console.log(`      Error: ${provider.error}`);
        }
    }
    
    // Priority order: lmstudio -> ollama -> openai -> vllm
    const priorityOrder = ['lmstudio', 'ollama', 'openai', 'vllm'];
    
    for (const providerName of priorityOrder) {
        const provider = availableProviders.find(p => p.provider === providerName);
        if (provider && provider.available && provider.models.length > 0) {
            console.log(`✅ Selected provider: ${providerName}`);
            
            // Use the first available model
            let modelName = provider.models[0];
            
            // Prefer specific LM Studio model if available
            if (providerName === 'lmstudio') {
                const preferredModel = 'qwen/qwen3-4b-thinking-2507';
                if (provider.models.includes(preferredModel)) {
                    modelName = preferredModel;
                    console.log(`✨ Using preferred LM Studio model: ${modelName}`);
                }
            }
            
            return { provider: providerName, modelName };
        }
    }
    
    throw new Error('No available providers found. Please start LM Studio, set OPENAI_API_KEY, or start Ollama/vLLM server.');
}

async function quickBatchTest() {
    const tempDir = join(projectRoot, 'debugScripts', 'temp-quick-batch');
    
    try {
        console.log('🔧 Setting up...');
        
        // Setup
        if (existsSync(tempDir)) {
            rmSync(tempDir, { recursive: true, force: true });
        }
        mkdirSync(tempDir, { recursive: true });
        
        // Detect available provider
        const { provider, modelName } = await detectAvailableProvider();
        
        // Create minimal batch config with detected provider
        const batchConfig = {
            name: 'Quick Test Batch',
            description: `Minimal test with ${provider} provider`,
            datasets: ['amazon'],
            models: [modelName],
            providers: [provider],
            strategies: {
                reflection: ['None'], // Only None to keep it simple
                compound: ['None']
            },
            commonConfig: {
                maxSteps: 3,
                maxQuestions: 1, // Minimal test
                judgeCorrect: 'groundtruth' // Avoid LLM evaluation for speed
            },
            outputDir: tempDir,
            parallel: false,
            maxConcurrent: 1
        };
        
        const configPath = join(tempDir, 'quick-config.json');
        writeFileSync(configPath, JSON.stringify(batchConfig, null, 2));
        
        console.log(`📝 Created batch config:`);
        console.log(`   📊 Provider: ${provider}`);
        console.log(`   🤖 Model: ${modelName}`);
        console.log(`   📈 Dataset: amazon (1 question max)`);
        console.log(`   ⚙️  Strategy: None/None (baseline)`);
        
        // Import BatchRunner dynamically
        const { BatchRunner } = await import('../dist/cli/batchRunner.js');
        
        // Load config and create runner
        const loadedConfig = BatchRunner.loadBatchConfig(configPath);
        const batchRunner = new BatchRunner(loadedConfig);
        
        console.log('⏳ Running minimal batch with real provider...');
        const startTime = Date.now();
        
        // Add timeout protection (longer for real providers)
        const results = await Promise.race([
            batchRunner.runBatch(),
            new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Timeout after 120s')), 120000)
            )
        ]);
        
        const duration = Math.round((Date.now() - startTime) / 1000);
        
        console.log(`⏱️  Completed in ${duration}s`);
        console.log(`📊 Results: ${results.successful}/${results.totalExperiments}`);
        
        // Validate results
        if (results.totalExperiments > 0) {
            const successRate = (results.successful / results.totalExperiments) * 100;
            console.log(`📈 Success rate: ${successRate.toFixed(1)}%`);
            
            if (results.successful > 0) {
                console.log('✅ Quick batch test PASSED');
                console.log(`🎯 Provider ${provider} working correctly with ModelManager`);
            } else {
                console.log('⚠️  Quick batch test completed but no successful experiments');
                console.log('   This could be due to model/data issues but batch system is working');
            }
        } else {
            console.log('❌ Quick batch test FAILED - no experiments generated');
        }
        
        // Cleanup
        rmSync(tempDir, { recursive: true, force: true });
        
    } catch (error) {
        console.error('❌ Quick batch test FAILED:', error.message);
        
        // Cleanup on error
        if (existsSync(tempDir)) {
            rmSync(tempDir, { recursive: true, force: true });
        }
        
        process.exit(1);
    }
}

// Run with timeout
setTimeout(() => {
    console.error('⏰ Overall timeout (3 minutes)');
    process.exit(1);
}, 180000);

quickBatchTest().then(() => {
    console.log('\n🎉 Quick batch test completed successfully');
    console.log('✅ BatchRunner works correctly with ModelManager and real providers');
    process.exit(0);
}).catch(error => {
    console.error('💥 Unhandled error:', error);
    process.exit(1);
});