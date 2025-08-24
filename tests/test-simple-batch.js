#!/usr/bin/env node

/**
 * Super Simple Batch Test - Just test with known provider
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { writeFileSync, existsSync, mkdirSync, rmSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

console.log('🧪 Super Simple Batch Test');
console.log('═════════════════════════════');

async function simpleTest() {
    const tempDir = join(projectRoot, 'temp-simple-batch');
    
    try {
        // Setup
        if (existsSync(tempDir)) {
            rmSync(tempDir, { recursive: true, force: true });
        }
        mkdirSync(tempDir, { recursive: true });
        
        // Import ModelProviderFactory for dynamic detection
        const { ModelProviderFactory } = await import('../dist/models/providers/modelProviderFactory.js');
        
        // Check available providers
        const availableProviders = await ModelProviderFactory.checkAllProviders();
        const firstAvailable = availableProviders.find(p => p.available && p.models.length > 0);
        
        if (!firstAvailable) {
            throw new Error('No available providers found');
        }
        
        let selectedModel = firstAvailable.models[0];
        
        // Prefer specific LM Studio model if available
        if (firstAvailable.provider === 'lmstudio') {
            const preferredModel = 'qwen/qwen3-4b-thinking-2507';
            if (firstAvailable.models.includes(preferredModel)) {
                selectedModel = preferredModel;
                console.log(`✨ Using preferred LM Studio model: ${selectedModel}`);
            }
        }
        
        // Use dynamically detected provider and model
        const batchConfig = {
            name: 'Simple Test',
            description: `Test with ${firstAvailable.provider} provider`,
            datasets: ['amazon'],
            models: [selectedModel],
            providers: [firstAvailable.provider],
            strategies: {
                reflection: ['None'],
                compound: ['None']
            },
            commonConfig: {
                maxSteps: 2,
                maxQuestions: 1,
                judgeCorrect: 'groundtruth'
            },
            outputDir: tempDir,
            parallel: false,
            maxConcurrent: 1
        };
        
        const configPath = join(tempDir, 'simple-config.json');
        writeFileSync(configPath, JSON.stringify(batchConfig, null, 2));
        
        console.log(`📝 Created simple batch config with ${firstAvailable.provider} provider`);
        
        // Import BatchRunner dynamically
        const { BatchRunner } = await import('../dist/cli/batchRunner.js');
        
        // Load config and create runner
        const loadedConfig = BatchRunner.loadBatchConfig(configPath);
        const batchRunner = new BatchRunner(loadedConfig);
        
        console.log('⏳ Running simple batch...');
        
        // Add timeout protection
        const results = await Promise.race([
            batchRunner.runBatch(),
            new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Timeout after 60s')), 60000)
            )
        ]);
        
        console.log(`📊 Results: ${results.successful}/${results.totalExperiments}`);
        
        if (results.successful > 0) {
            console.log('✅ Simple batch test PASSED');
        } else {
            console.log('❌ Simple batch test FAILED - no successful experiments');
        }
        
        // Cleanup
        rmSync(tempDir, { recursive: true, force: true });
        
    } catch (error) {
        console.error('❌ Simple batch test FAILED:', error.message);
        console.error('Stack:', error.stack);
        
        // Cleanup on error
        if (existsSync(tempDir)) {
            rmSync(tempDir, { recursive: true, force: true });
        }
        
        process.exit(1);
    }
}

simpleTest().then(() => {
    console.log('\n🎉 Simple batch test completed');
    process.exit(0);
}).catch(error => {
    console.error('💥 Unhandled error:', error);
    process.exit(1);
});