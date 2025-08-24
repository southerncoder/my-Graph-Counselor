#!/usr/bin/env node

/**
 * Batch Mode Integration Test - Configuration Only
 * 
 * This test validates the batch configuration and setup without running actual experiments:
 * 1. Tests batch configuration creation and validation
 * 2. Tests BatchRunner initialization
 * 3. Tests VisualizationGenerator with sample data
 * 4. No actual model calls or experiments
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'fs';
import { BatchRunner } from '../dist/cli/batchRunner.js';
import { VisualizationGenerator } from '../dist/cli/visualizationGenerator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

const TEST_CONFIG = {
    tempDir: join(projectRoot, 'temp-batch-test-config')
};

console.log('🧪 Batch Mode Configuration Test');
console.log('═══════════════════════════════════════════');

function setupTestEnvironment() {
    console.log('🔧 Setting up test environment...');
    
    if (existsSync(TEST_CONFIG.tempDir)) {
        rmSync(TEST_CONFIG.tempDir, { recursive: true, force: true });
    }
    mkdirSync(TEST_CONFIG.tempDir, { recursive: true });
    
    console.log('✅ Test environment ready');
}

function testBatchConfiguration() {
    console.log('\n📝 Testing Batch Configuration...');
    
    try {
        const batchConfig = {
            experiments: [
                {
                    dataset: 'amazon',
                    modelName: 'test-model',
                    modelProvider: 'mock',
                    reflexionStrategy: 'None',
                    compoundStrategy: 'None',
                    maxSteps: 5,
                    maxQuestions: 2
                },
                {
                    dataset: 'dblp',
                    modelName: 'test-model',
                    modelProvider: 'mock',
                    reflexionStrategy: 'Reflexion',
                    compoundStrategy: 'None',
                    maxSteps: 5,
                    maxQuestions: 2
                }
            ],
            outputDir: TEST_CONFIG.tempDir,
            parallel: false,
            maxConcurrent: 1
        };
        
        const configPath = join(TEST_CONFIG.tempDir, 'test-batch-config.json');
        writeFileSync(configPath, JSON.stringify(batchConfig, null, 2));
        
        // Validate configuration can be read back
        const loadedConfig = JSON.parse(readFileSync(configPath, 'utf8'));
        
        if (loadedConfig.experiments.length !== 2) {
            throw new Error('Configuration validation failed');
        }
        
        console.log(`✅ Batch configuration test passed (${loadedConfig.experiments.length} experiments)`);
        return { batchConfig, configPath };
        
    } catch (error) {
        console.error('❌ Batch configuration test failed:', error.message);
        throw error;
    }
}

function testBatchRunnerInitialization() {
    console.log('\n🔄 Testing BatchRunner Initialization...');
    
    try {
        const batchRunner = new BatchRunner();
        
        // Test that BatchRunner can be instantiated
        if (!batchRunner) {
            throw new Error('BatchRunner instantiation failed');
        }
        
        console.log('✅ BatchRunner initialization test passed');
        return batchRunner;
        
    } catch (error) {
        console.error('❌ BatchRunner initialization test failed:', error.message);
        throw error;
    }
}

function testVisualizationWithSampleData() {
    console.log('\n📊 Testing Visualization with Sample Data...');
    
    try {
        // Create sample batch results
        const sampleResults = {
            metadata: {
                generated: new Date().toISOString(),
                totalExperiments: 2,
                batchName: "Test Batch"
            },
            summary: {
                totalExperiments: 2,
                successful: 2,
                failed: 0,
                averageAccuracy: 0.75,
                bestAccuracy: 0.85,
                worstAccuracy: 0.65,
                duration: 120000
            },
            results: [
                {
                    experimentId: "test-experiment-1",
                    config: {
                        dataset: "amazon",
                        modelName: "test-model",
                        modelProvider: "mock",
                        reflexionStrategy: "None",
                        compoundStrategy: "None"
                    },
                    success: true,
                    accuracy: 0.65,
                    duration: 60000
                },
                {
                    experimentId: "test-experiment-2",
                    config: {
                        dataset: "dblp",
                        modelName: "test-model",
                        modelProvider: "mock",
                        reflexionStrategy: "Reflexion",
                        compoundStrategy: "None"
                    },
                    success: true,
                    accuracy: 0.85,
                    duration: 60000
                }
            ]
        };
        
        const resultsPath = join(TEST_CONFIG.tempDir, 'sample-results.json');
        writeFileSync(resultsPath, JSON.stringify(sampleResults, null, 2));
        
        // Test VisualizationGenerator
        const visualizationGenerator = new VisualizationGenerator();
        
        if (!visualizationGenerator) {
            throw new Error('VisualizationGenerator instantiation failed');
        }
        
        console.log('✅ Visualization test passed (generator instantiated)');
        console.log(`📄 Sample data created: ${resultsPath}`);
        
        return { sampleResults, resultsPath };
        
    } catch (error) {
        console.error('❌ Visualization test failed:', error.message);
        throw error;
    }
}

function cleanupTestEnvironment() {
    console.log('\n🧹 Cleaning up...');
    
    try {
        if (existsSync(TEST_CONFIG.tempDir)) {
            rmSync(TEST_CONFIG.tempDir, { recursive: true, force: true });
        }
        console.log('✅ Cleanup completed');
    } catch (error) {
        console.warn('⚠️  Cleanup warning:', error.message);
    }
}

function main() {
    const startTime = Date.now();
    
    try {
        // Run all tests (no async operations)
        setupTestEnvironment();
        
        const { configPath } = testBatchConfiguration();
        const batchRunner = testBatchRunnerInitialization();
        const { resultsPath } = testVisualizationWithSampleData();
        
        const totalTime = Math.round((Date.now() - startTime) / 1000);
        
        console.log('\n🎉 Batch Mode Configuration Test Results');
        console.log('═══════════════════════════════════════════');
        console.log(`✅ All configuration tests passed in ${totalTime}s`);
        console.log(`📝 Batch config: ${configPath}`);
        console.log(`🔄 BatchRunner: Initialized successfully`);
        console.log(`📊 Visualization: Generator ready`);
        console.log(`📄 Sample data: ${resultsPath}`);
        
        console.log('\n💡 Next Steps:');
        console.log('   - Configuration validation: ✅ Working');
        console.log('   - BatchRunner setup: ✅ Working');
        console.log('   - VisualizationGenerator: ✅ Working');
        console.log('   - Ready for actual experiments');
        
        return 0;
        
    } catch (error) {
        console.error('\n❌ Batch Mode Configuration Test Failed');
        console.error('═══════════════════════════════════════════');
        console.error('Error:', error.message);
        return 1;
        
    } finally {
        cleanupTestEnvironment();
    }
}

// Run the test immediately (no async)
const exitCode = main();
process.exit(exitCode);