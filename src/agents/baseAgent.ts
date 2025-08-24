/**
 * Base GraphAgent implementation - TypeScript port of GraphAgent.py
 */

import { 
  AgentConfig, 
  ReasoningStep, 
  GraphAction, 
  GraphToolError, 
  ReasoningError,
  ModelConfig 
} from '../types/index.js';
import { GraphActionExecutor } from '../tools/actionExecutor.js';
import { ActionParser } from '../utils/actionParser.js';
import { ModelManager } from '../models/index.js';

export abstract class BaseGraphAgent {
  protected config: AgentConfig;
  protected modelManager: ModelManager;
  protected executor: GraphActionExecutor;
  protected reasoning: ReasoningStep[] = [];
  protected currentStep: number = 0;

  constructor(config: AgentConfig, modelManager: ModelManager, executor: GraphActionExecutor) {
    this.config = config;
    this.modelManager = modelManager;
    this.executor = executor;
  }

  /**
   * Main reasoning loop - runs until answer found or max steps reached
   */
  async run(question: string): Promise<{ answer: string; reasoning: ReasoningStep[] }> {
    this.reset();
    
    try {
      while (this.currentStep < this.config.maxSteps) {
        const step = await this.step(question);
        this.reasoning.push(step);
        this.currentStep++;

        // Check if we have a final answer
        if (step.action.type === 'Finish') {
          return {
            answer: step.action.args[0],
            reasoning: this.reasoning
          };
        }
      }

      // Max steps reached without finding answer
      throw new ReasoningError(`Max steps (${this.config.maxSteps}) reached without finding answer`, this.currentStep);
      
    } catch (error) {
      if (error instanceof ReasoningError || error instanceof GraphToolError) {
        throw error;
      }
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new ReasoningError(`Reasoning failed: ${errorMessage}`, this.currentStep);
    }
  }

  /**
   * Execute a single reasoning step
   */
  protected async step(question: string): Promise<ReasoningStep> {
    // Generate thought and action
    const prompt = this.buildPrompt(question);
    const response = await this.callModel(prompt);
    
    // Parse the response to extract thought and action
    const { thought, actionString } = this.parseResponse(response);
    
    // Parse and execute action
    const action = ActionParser.parseAction(actionString);
    const observation = await this.executor.executeAction(action);

    return {
      thought,
      action,
      observation
    };
  }

  /**
   * Reset agent state for new question
   */
  protected reset(): void {
    this.reasoning = [];
    this.currentStep = 0;
  }

  /**
   * Build prompt for the current step
   */
  protected abstract buildPrompt(question: string): string;

  /**
   * Call the language model
   */
  protected abstract callModel(prompt: string): Promise<string>;

  /**
   * Parse model response to extract thought and action
   */
  protected parseResponse(response: string): { thought: string; actionString: string } {
    const lines = response.trim().split('\n');
    let thought = '';
    let actionString = '';

    // Find the last valid Thought and Action pair
    let lastThought = '';
    let lastAction = '';

    for (const line of lines) {
      const trimmed = line.trim();
      
      if (trimmed.startsWith('Thought') || trimmed.startsWith('thought')) {
        // Extract thought content
        const colonIndex = trimmed.indexOf(':');
        if (colonIndex !== -1) {
          const thoughtContent = trimmed.substring(colonIndex + 1).trim();
          if (thoughtContent) {
            lastThought = thoughtContent;
          }
        }
      } else if (trimmed.startsWith('Action') || trimmed.startsWith('action')) {
        // Extract action content
        const colonIndex = trimmed.indexOf(':');
        if (colonIndex !== -1) {
          const actionContent = trimmed.substring(colonIndex + 1).trim();
          if (actionContent) {
            lastAction = actionContent;
          }
        }
      } else if (this.isActionLine(trimmed)) {
        // Direct action without "Action:" prefix - extract just the action part
        const actionTypes = ['Retrieve[', 'Feature[', 'Neighbor[', 'Degree[', 'Finish['];
        for (const actionType of actionTypes) {
          const actionIndex = trimmed.indexOf(actionType);
          if (actionIndex !== -1) {
            lastAction = trimmed.substring(actionIndex);
            break;
          }
        }
      }
    }

    // Use the last valid thought and action found
    thought = lastThought || 'Processing step...';
    actionString = lastAction;

    if (!actionString) {
      // Log the response for debugging
      console.log('❌ No action found in response. Full response:');
      console.log(response.substring(0, 500) + (response.length > 500 ? '...' : ''));
      throw new Error(`No action found in response`);
    }

    return { thought, actionString };
  }

  /**
   * Check if a line contains an action
   */
  protected isActionLine(line: string): boolean {
    const actionTypes = ['Retrieve[', 'Feature[', 'Neighbor[', 'Degree[', 'Finish['];
    return actionTypes.some(type => line.includes(type));
  }

  /**
   * Get current reasoning steps
   */
  getReasoning(): ReasoningStep[] {
    return [...this.reasoning];
  }

  /**
   * Get current step number
   */
  getCurrentStep(): number {
    return this.currentStep;
  }

  /**
   * Get agent configuration
   */
  getConfig(): AgentConfig {
    return { ...this.config };
  }

  /**
   * Format reasoning steps for display
   */
  formatReasoning(): string {
    return this.reasoning.map((step, index) => {
      const stepNum = index + 1;
      const actionStr = ActionParser.formatAction(step.action);
      return `Step ${stepNum}:\nThought: ${step.thought}\nAction: ${actionStr}\nObservation: ${step.observation}\n`;
    }).join('\n');
  }

  /**
   * Get token count for a string (approximate)
   */
  protected getTokenCount(text: string): number {
    // Simple approximation: ~4 characters per token
    return Math.ceil(text.length / 4);
  }

  /**
   * Check if context is getting too long
   */
  protected isContextTooLong(prompt: string): boolean {
    const tokenCount = this.getTokenCount(prompt);
    const maxTokens = this.modelManager.getConfig().maxTokens || 2048;
    return tokenCount > (maxTokens * 0.8); // Use 80% of max tokens for safety
  }

  /**
   * Truncate reasoning history if needed
   */
  protected truncateReasoningIfNeeded(): void {
    const maxSteps = Math.floor(this.config.maxSteps * 0.8);
    if (this.reasoning.length > maxSteps) {
      this.reasoning = this.reasoning.slice(-maxSteps);
    }
  }
}