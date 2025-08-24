#!/usr/bin/env node

/**
 * Minimal test to isolate the issue
 */

import { ModelManager } from '../dist/models/modelManager.js';

async function minimalTest() {
  console.log('🔍 Minimal Test - Checking Model Response');

  try {
    console.log('🤖 Creating model manager...');
    const modelManager = await ModelManager.createWithAutoDetection();
    console.log('✅ Model manager created');

    const prompt = `You are an expert in graph-based reasoning. Answer questions using EXACTLY this format:

Thought 1: Find item node
Action 1: Retrieve[Dolica DC-BP511 1400mAh Canon Battery]

Question: Could you specify the brand of Dolica DC-BP511 1400mAh Canon Battery?

Thought 1:`;

    console.log('📤 Sending test prompt...');
    const response = await modelManager.generateResponse(prompt);
    console.log('📥 Response received');
    console.log('Response content:', response.content.substring(0, 200));
    console.log('Response length:', response.content.length);

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.stack) {
      console.error('Stack:', error.stack.split('\n').slice(0, 5).join('\n'));
    }
  }
}

minimalTest().catch(console.error);