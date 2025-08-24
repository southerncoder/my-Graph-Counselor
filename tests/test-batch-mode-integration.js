#!/usr/bin/env node

/**
 * Batch Mode Integration Test - Simple & Fast
 * 
 * This test validates the batch experiment functionality by:
 * 1. Creating a minimal batch configuration
 * 2. Running a small batch with mock provider
 * 3. Validating results and report generation
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'fs';
import { BatchRunner } from '../dist/cli/batchRunner.js';
import { VisualizationGenerator } from '../dist/cli/visualizationGenerator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

// Simple test configuration
const TEST_CONFIG = {
    timeout: 60000, // 1 minute
    tempDir: join(projectRoot, 'temp-batch-test'),
    maxQuestions: 2, // Very small for speed
    maxSteps: 5     // Very small for speed
};

console.log('🧪 Batch Mode Integration Test (Simple)');
console.log('══════════════════════════════════════════════');

function setupTestEnvironment() {
    console.log('🔧 Setting up test environment...');
    
    // Create temp directory
    if (existsSync(TEST_CONFIG.tempDir)) {
        rmSync(TEST_CONFIG.tempDir, { recursive: true, force: true });
    }
    mkdirSync(TEST_CONFIG.tempDir, { recursive: true });
    
    console.log('✅ Test environment ready');
}

function createSimpleBatchConfig() {
    console.log('📝 Creating simple batch configuration...');
    
    const batchConfig = {
        experiments: [
            {
                dataset: 'amazon',
                modelName: 'test-model',
                modelProvider: 'mock',
                reflexionStrategy: 'None',
                compoundStrategy: 'None',
                maxSteps: TEST_CONFIG.maxSteps,
                maxQuestions: TEST_CONFIG.maxQuestions
            },
            {
                dataset: 'amazon',
                modelName: 'test-model',
                modelProvider: 'mock',
                reflexionStrategy: 'Reflexion',
                compoundStrategy: 'None',
                maxSteps: TEST_CONFIG.maxSteps,
                maxQuestions: TEST_CONFIG.maxQuestions
            }
        ],
        outputDir: TEST_CONFIG.tempDir,
        parallel: false,
        maxConcurrent: 1
    };
    
    const configPath = join(TEST_CONFIG.tempDir, 'simple-batch-config.json');
    writeFileSync(configPath, JSON.stringify(batchConfig, null, 2));
    
    console.log(`✅ Batch config created: ${batchConfig.experiments.length} experiments`);
    
    return { batchConfig, configPath };
}

async function testBatchExecution(configPath) {
    console.log('\n🔄 Testing Batch Execution...');
    console.log('──────────────────────────────────');
    
    const batchRunner = new BatchRunner();
    
    try {
        console.log('⏳ Starting batch run...');
        const startTime = Date.now();
        
        const results = await Promise.race([
            batchRunner.runBatch(configPath),
            new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Batch execution timeout')), 45000)
            )
        ]);
        
        const duration = Date.now() - startTime;
        
        console.log(`⏱️  Batch completed in ${Math.round(duration / 1000)}s`);
        console.log(`📊 Results: ${results.successful}/${results.totalExperiments} successful`);
        
        // Basic validation
        if (!results.results || !Array.isArray(results.results)) {
            throw new Error('Invalid results structure');
        }
        
        if (results.results.length !== 2) {
            throw new Error(`Expected 2 results, got ${results.results.length}`);
        }
        
        console.log('✅ Batch execution test passed');
        return results;
        
    } catch (error) {
        console.error('❌ Batch execution test failed:', error.message);
        throw error;
    }
}

async function testQuickVisualization(batchResults) {
    console.log('\n📊 Testing Quick Visualization...');
    console.log('──────────────────────────────────');
    
    try {
        // Save batch results to file
        const resultsPath = join(TEST_CONFIG.tempDir, 'quick-batch-results.json');
        writeFileSync(resultsPath, JSON.stringify(batchResults, null, 2));
        
        const visualizationGenerator = new VisualizationGenerator();
        
        // Test JSON generation only (fastest)
        console.log('📋 Generating JSON report...');
        const jsonReport = await visualizationGenerator.generateReport(
            resultsPath,
            'json',
            TEST_CONFIG.tempDir,
            false, // no charts
            true,  // include stats
            false  // no comparisons for speed
        );
        
        if (!existsSync(jsonReport.filePath)) {
            throw new Error('JSON report file not created');
        }
        
        // Quick content validation
        const jsonContent = JSON.parse(readFileSync(jsonReport.filePath, 'utf8'));
        if (!jsonContent.metadata || !jsonContent.summary) {
            throw new Error('JSON report missing required sections');
        }
        
        console.log('✅ Quick visualization test passed');
        console.log(`📄 JSON report: ${jsonReport.filePath}`);
        
        return jsonReport;
        
    } catch (error) {
        console.error('❌ Quick visualization test failed:', error.message);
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

async function main() {
    const startTime = Date.now();
    
    try {
        // Setup
        setupTestEnvironment();
        
        // Create batch configuration
        const { configPath } = createSimpleBatchConfig();
        
        // Test batch execution
        const batchResults = await testBatchExecution(configPath);
        
        // Test visualization generation
        const report = await testQuickVisualization(batchResults);
        
        const totalTime = Math.round((Date.now() - startTime) / 1000);
        
        console.log('\n🎉 Batch Mode Integration Test Results');
        console.log('══════════════════════════════════════════════');
        console.log(`✅ All tests passed in ${totalTime}s`);
        console.log(`📊 Batch: ${batchResults.successful}/${batchResults.totalExperiments} successful`);
        console.log(`📄 Report generated: JSON format`);
        console.log(`🎯 Provider used: mock (reliable)`);
        
        process.exit(0);
        
    } catch (error) {
        console.error('\n❌ Batch Mode Integration Test Failed');
        console.error('══════════════════════════════════════════════');
        console.error('Error:', error.message);
        process.exit(1);
        
    } finally {
        // Always cleanup
        cleanupTestEnvironment();
    }
}

// Handle timeout
setTimeout(() => {
    console.error('\n⏰ Test timeout reached (60s)');
    cleanupTestEnvironment();
    process.exit(1);
}, TEST_CONFIG.timeout);

// Run the test
if (import.meta.url === `file://${process.argv[1]}`) {
    main().catch(error => {
        console.error('Unhandled error:', error);
        cleanupTestEnvironment();
        process.exit(1);
    });
}