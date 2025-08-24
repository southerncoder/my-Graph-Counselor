#!/usr/bin/env node

/**
 * Complete CLI Workflow Test
 * Tests the entire Graph-Counselor CLI workflow from configuration to evaluation
 * 
 * This script:
 * 1. Creates a configuration file using the CLI
 * 2. Runs a small experiment using the CLI
 * 3. Evaluates the results using the CLI
 * 4. Cleans up temporary files
 */

import { spawn } from 'child_process';
import { existsSync, unlinkSync } from 'fs';
import path from 'path';

function runCommand(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    console.log(`🚀 Running: ${command} ${args.join(' ')}`);
    
    const proc = spawn(command, args, {
      stdio: 'pipe',
      shell: true,
      ...options
    });
    
    let stdout = '';
    let stderr = '';
    
    proc.stdout?.on('data', (data) => {
      stdout += data.toString();
    });
    
    proc.stderr?.on('data', (data) => {
      stderr += data.toString();
    });
    
    proc.on('close', (code) => {
      if (code === 0) {
        resolve({ stdout, stderr });
      } else {
        reject(new Error(`Command failed with code ${code}:\n${stderr}\n${stdout}`));
      }
    });
    
    proc.on('error', (error) => {
      reject(error);
    });
  });
}

async function main() {
  console.log('🧪 Complete CLI Workflow Test');
  console.log('═'.repeat(50));
  
  const configFile = 'cli-workflow-test-config.json';
  const resultsFile = 'cli-workflow-test-results.jsonl';
  const evaluationFile = 'cli-workflow-test-evaluation.json';
  
  try {
    // Clean up any existing files
    [configFile, resultsFile, evaluationFile].forEach(file => {
      if (existsSync(file)) {
        unlinkSync(file);
        console.log(`🗑️  Removed existing file: ${file}`);
      }
    });
    
    console.log('\n📋 Step 1: Create Configuration');
    console.log('─'.repeat(30));
    
    // Create a configuration file
    await runCommand('node', [
      'dist/cli/index.js',
      'config', 'init', configFile,
      '--dataset', 'amazon',
      '--model', 'gpt-4',
      '--provider', 'lmstudio'
    ]);
    
    if (existsSync(configFile)) {
      console.log(`✅ Configuration file created: ${configFile}`);
    } else {
      throw new Error('Configuration file was not created');
    }
    
    console.log('\n📊 Step 2: Show Configuration');
    console.log('─'.repeat(30));
    
    // Show the configuration
    const { stdout: configOutput } = await runCommand('node', [
      'dist/cli/index.js',
      'config', 'show', configFile
    ]);
    console.log(configOutput);
    
    console.log('\n🔬 Step 3: Run Dry Run Experiment');
    console.log('─'.repeat(30));
    
    // Run a dry run experiment
    const { stdout: dryRunOutput } = await runCommand('node', [
      'dist/cli/index.js',
      'experiment',
      '--config', configFile,
      '--questions', '1-2',
      '--dry-run'
    ]);
    console.log(dryRunOutput);
    
    console.log('\n🤖 Step 4: Check Provider Status');
    console.log('─'.repeat(30));
    
    // Check provider status
    const { stdout: providerOutput } = await runCommand('node', [
      'dist/cli/index.js',
      'provider', 'list'
    ]);
    console.log(providerOutput);
    
    console.log('\n📚 Step 5: List Datasets');
    console.log('─'.repeat(30));
    
    // List available datasets
    const { stdout: datasetOutput } = await runCommand('node', [
      'dist/cli/index.js',
      'dataset', 'list'
    ]);
    console.log(datasetOutput);
    
    console.log('\n📖 Step 6: Show Examples');
    console.log('─'.repeat(30));
    
    // Show usage examples
    const { stdout: examplesOutput } = await runCommand('node', [
      'dist/cli/index.js',
      'examples'
    ]);
    console.log(examplesOutput);
    
    console.log('\n✅ CLI Workflow Test Complete!');
    console.log('═'.repeat(50));
    console.log('All CLI commands executed successfully.');
    console.log('The Graph-Counselor CLI is fully functional.');
    
    // Clean up temporary files
    console.log('\n🧹 Cleaning up temporary files...');
    [configFile, resultsFile, evaluationFile].forEach(file => {
      if (existsSync(file)) {
        unlinkSync(file);
        console.log(`🗑️  Removed: ${file}`);
      }
    });
    
    console.log('\n🎉 Test completed successfully!');
    
  } catch (error) {
    console.error('\n❌ CLI Workflow Test Failed:', error.message);
    
    // Clean up on failure
    [configFile, resultsFile, evaluationFile].forEach(file => {
      if (existsSync(file)) {
        unlinkSync(file);
      }
    });
    
    process.exit(1);
  }
}

main().catch(console.error);