/**
 * GraphAgent implementation - TypeScript port of GraphAgent.py
 */

import { AgentConfig, DatasetName } from '../types/index.js';
import { BaseGraphAgent } from './baseAgent.js';
import { GraphActionExecutor } from '../tools/actionExecutor.js';
import { ModelManager } from '../models/index.js';

export class GraphAgent extends BaseGraphAgent {
  private dataset: DatasetName;
  private graphDefinition: string;
  private examples: string;
  private instruction: string;

  constructor(
    config: AgentConfig, 
    modelManager: ModelManager, 
    executor: GraphActionExecutor,
    dataset: DatasetName,
    graphDefinition: string,
    examples: string,
    instruction?: string
  ) {
    super(config, modelManager, executor);
    this.dataset = dataset;
    this.graphDefinition = graphDefinition;
    this.examples = examples;
    this.instruction = instruction || '';
  }

  /**
   * Build prompt for the current reasoning step
   */
  protected buildPrompt(question: string): string {
    let prompt = '';

    // Add instruction template first (if available)
    if (this.instruction) {
      prompt += this.instruction + '\n\n';
    }

    // Add graph definition
    prompt += this.graphDefinition + '\n\n';

    // Add examples if available
    if (this.examples) {
      prompt += this.examples + '\n\n';
    }

    // Add current question
    prompt += `Question: ${question}\n`;

    // Add previous reasoning steps
    for (let i = 0; i < this.reasoning.length; i++) {
      const step = this.reasoning[i];
      const stepNum = i + 1;
      const actionStr = this.formatActionForPrompt(step.action);
      
      prompt += `Thought ${stepNum}: ${step.thought}\n`;
      prompt += `Action ${stepNum}: ${actionStr}\n`;
      prompt += `Observation ${stepNum}: ${step.observation}\n`;
    }

    // Add prompt for next step
    const nextStepNum = this.reasoning.length + 1;
    prompt += `Thought ${nextStepNum}:`;

    return prompt;
  }

  /**
   * Call the language model
   */
  protected async callModel(prompt: string): Promise<string> {
    try {
      const response = await this.modelManager.generateResponse(prompt);
      return response.content;
    } catch (error) {
      console.error('Model call failed:', error);
      throw error;
    }
  }

  /**
   * Format action for inclusion in prompt
   */
  private formatActionForPrompt(action: any): string {
    return `${action.type}[${action.args.join(', ')}]`;
  }

  /**
   * Get reasoning statistics
   */
  getReasoningStats(): Record<string, any> {
    const actionTypes = this.reasoning.map(step => step.action.type);
    const actionCounts = actionTypes.reduce((counts, type) => {
      counts[type] = (counts[type] || 0) + 1;
      return counts;
    }, {} as Record<string, number>);

    return {
      totalSteps: this.reasoning.length,
      actionCounts,
      dataset: this.dataset,
      config: this.config
    };
  }

  /**
   * Check if the agent has found a final answer
   */
  hasAnswer(): boolean {
    return this.reasoning.length > 0 && 
           this.reasoning[this.reasoning.length - 1].action.type === 'Finish';
  }

  /**
   * Get the final answer if available
   */
  getAnswer(): string | null {
    if (this.hasAnswer()) {
      return this.reasoning[this.reasoning.length - 1].action.args[0];
    }
    return null;
  }

  /**
   * Set custom examples for this agent
   */
  setExamples(examples: string): void {
    this.examples = examples;
  }

  /**
   * Set custom graph definition for this agent
   */
  setGraphDefinition(definition: string): void {
    this.graphDefinition = definition;
  }
}