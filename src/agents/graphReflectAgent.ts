import { BaseGraphAgent } from './baseAgent.js';
import { 
  AgentConfig, 
  DatasetName, 
  ReasoningStep, 
  ReflectionData,
  GraphQuery,
  GraphExecutionResult
} from '../types/index.js';
import { GraphActionExecutor } from '../tools/actionExecutor.js';
import { ModelManager } from '../models/index.js';

/**
 * GraphReflectAgent extends the base agent with reflection capabilities.
 * This agent can learn from previous failures and adjust its reasoning strategy.
 */
export class GraphReflectAgent extends BaseGraphAgent {
  private reflections: string[] = [];
  private reflectionsStr: string = '';
  private roundNumber: number = 1;
  private dataset: DatasetName;
  private maxReflect: number;
  private graphDefinition: string = '';
  private examples: string = '';

  constructor(
    config: AgentConfig,
    modelManager: ModelManager,
    executor: GraphActionExecutor,
    dataset: DatasetName,
    graphDefinition: string = '',
    examples: string = ''
  ) {
    super(config, modelManager, executor);
    this.dataset = dataset;
    this.maxReflect = config.maxReflections || 3;
    this.graphDefinition = graphDefinition;
    this.examples = examples;
  }

  /**
   * Required abstract method: Build prompt for the current step
   */
  protected buildPrompt(question: string): string {
    const context = this.buildBaseContext(question);
    return this.preparePromptWithReflections(question, context);
  }

  /**
   * Required abstract method: Call the language model
   */
  protected async callModel(prompt: string): Promise<string> {
    try {
      const response = await this.modelManager.generateResponse(prompt);
      return response.content;
    } catch (error) {
      console.error('Model call failed in reflection agent:', error);
      throw error;
    }
  }

  /**
   * Build basic context for the question
   */
  private buildBaseContext(question: string): string {
    let context = `Graph Definition:\n${this.graphDefinition}\n\n`;
    context += `Examples:\n${this.examples}\n\n`;
    context += `Question: ${question}\n\n`;
    
    // Add current reasoning history
    if (this.reasoning.length > 0) {
      context += 'Previous reasoning:\n';
      this.reasoning.forEach((step, index) => {
        context += `Thought ${index + 1}: ${step.thought}\n`;
        context += `Action ${index + 1}: ${step.action.type}[${step.action.args.join(', ')}]\n`;
        context += `Observation ${index + 1}: ${step.observation}\n`;
      });
    }
    
    return context;
  }

  /**
   * Execute a query with reflection capabilities
   */
  public async executeWithReflection(query: GraphQuery): Promise<GraphExecutionResult> {
    const { question } = query;
    let finalResult: GraphExecutionResult | null = null;
    
    for (let round = 1; round <= this.maxReflect; round++) {
      this.roundNumber = round;
      
      try {
        // Run the main reasoning loop
        const result = await this.run(question);
        
        // Convert to GraphExecutionResult format
        finalResult = {
          success: true,
          answer: result.answer,
          reasoning: this.formatReasoningForReflection(result.reasoning),
          actions: result.reasoning.map(step => step.action),
          metadata: {
            totalSteps: result.reasoning.length,
            reflectionRounds: round,
            dataset: this.dataset
          }
        };
        break;
        
      } catch (error) {
        // If this wasn't the last round, generate reflection
        if (round < this.maxReflect) {
          const reasoning = this.reasoning.map(step => 
            `Thought: ${step.thought}\nAction: ${step.action.type}[${step.action.args.join(', ')}]\nObservation: ${step.observation}`
          ).join('\n');
          
          const reflection = await this.generateReflection(question, reasoning);
          if (reflection) {
            this.addReflection(reflection);
          }
          
          // Reset for next round
          this.reset();
        } else {
          // Last round failed
          finalResult = {
            success: false,
            answer: '',
            reasoning: error instanceof Error ? error.message : 'Unknown error',
            actions: [],
            metadata: {
              totalSteps: this.reasoning.length,
              reflectionRounds: round,
              dataset: this.dataset
            }
          };
        }
      }
    }

    return finalResult || {
      success: false,
      answer: '',
      reasoning: 'All reflection rounds failed',
      actions: [],
      metadata: {
        totalSteps: 0,
        reflectionRounds: this.roundNumber,
        dataset: this.dataset
      }
    };
  }

  /**
   * Format reasoning steps into a string for reflection
   */
  private formatReasoningForReflection(reasoning: ReasoningStep[]): string {
    return reasoning.map((step, index) => 
      `Thought ${index + 1}: ${step.thought}\nAction ${index + 1}: ${step.action.type}[${step.action.args.join(', ')}]\nObservation ${index + 1}: ${step.observation}`
    ).join('\n');
  }

  /**
   * Prepare prompt with reflection context
   */
  private preparePromptWithReflections(question: string, originalContext: string): string {
    let prompt = originalContext;
    
    // Add reflection examples for the first round
    if (this.roundNumber === 1) {
      const reflectExamples = this.getReflectExamples();
      if (reflectExamples) {
        prompt += '\n\n' + reflectExamples;
      }
    }
    
    // Add previous reflections if any
    if (this.reflections.length > 0) {
      const reflectionHeader = 'Previous reflection insights:\n';
      const formattedReflections = this.formatReflections(this.reflections, reflectionHeader);
      prompt += '\n\n' + formattedReflections;
    }
    
    return prompt;
  }

  /**
   * Generate reflection based on failed attempt
   */
  private async generateReflection(question: string, failedReasoning: string): Promise<string | null> {
    try {
      const reflectionPrompt = this.buildReflectionPrompt(question, failedReasoning);
      
      // Simple reflection generation - in practice would call model
      const reflection = this.extractSimpleReflection(question, failedReasoning);
      return reflection;
      
    } catch (error) {
      console.error('Error generating reflection:', error);
      return null;
    }
  }

  /**
   * Extract a simple reflection based on common patterns
   */
  private extractSimpleReflection(question: string, failedReasoning: string): string {
    // Analyze common failure patterns and generate appropriate reflections
    if (failedReasoning.includes('does not exist') || failedReasoning.includes('not found')) {
      return 'I should verify the correct feature names and node IDs available in the graph before attempting to access them.';
    }
    
    if (failedReasoning.includes('Feature[') && failedReasoning.includes('does not exist')) {
      return 'I need to use the correct feature names for this dataset - check the graph schema for valid feature names.';
    }
    
    if (failedReasoning.includes('Neighbor[') && failedReasoning.includes('does not exist')) {
      return 'I should use the complete relationship names as defined in the graph schema rather than simplified terms.';
    }
    
    return 'I should analyze the error more carefully and adjust my approach based on the graph structure and available operations.';
  }

  /**
   * Build reflection prompt
   */
  private buildReflectionPrompt(question: string, failedReasoning: string): string {
    const reflectExamples = this.getReflectExamples();
    const lastAttempt = this.formatLastAttempt(failedReasoning, question);
    
    return `${reflectExamples}\n\n${lastAttempt}\n\nReflection: `;
  }

  /**
   * Add a reflection to the collection
   */
  private addReflection(reflection: string): void {
    this.reflections.push(reflection);
    this.reflectionsStr = this.reflections.join('\n');
  }

  /**
   * Get reflection examples based on the dataset
   */
  private getReflectExamples(): string {
    const reflectExamples: Record<DatasetName, string> = {
      maple: `Previous trial Details:
Question: When was the paper Strongly Interacting Higgs Sector in the Minimal Standard Model published?
Thought 1: I need to find the node and check its year feature.
Action 1: Retrieve[Strongly Interacting Higgs Sector in the Minimal Standard Model]
Observation 1: The ID of this node is 3101448248.
Thought 2: Now I should check the year feature.
Action 2: Feature[3101448248, publication_year]
Observation 2: The node or feature name does not exist in the graph. This might because your given feature name is not correct. Please modify it.
Thought 3: Let me try with 'year' instead.
Action 3: Feature[3101448248, year]
Observation 3: The year is 1993.
Thought 4: The published year is 1993.
Action 4: Finish[1993]

Reflection:
- The main issue was using the wrong feature name 'publication_year' instead of 'year'
- I should verify the correct feature names available in the graph
- For future queries, I should use the standard feature name 'year' for publication dates
(END OF REFLECTION)`,

      amazon: `Previous trial Details:
Question: What is the price of the item Purple Sequin Tiny Dancer Tutu?
Thought 1: I need to find the item and check its price.
Action 1: Retrieve[Purple Sequin Tiny Dancer Tutu]
Observation 1: The ID of this node is 0000037214.
Thought 2: Now I should check the cost feature.
Action 2: Feature[0000037214, cost]
Observation 2: The node or feature name does not exist. Please modify it.
Thought 3: Let me try with 'price' instead.
Action 3: Feature[0000037214, price]
Observation 3: The price of the item is 6.99.
Thought 4: The price is 6.99.
Action 4: Finish[6.99]

Reflection:
- The main issue was using the wrong feature name 'cost' instead of 'price'
- I should verify the correct feature names available for item nodes
- For future queries about item pricing, I should use 'price' as the feature name
(END OF REFLECTION)`,

      biomedical: `Previous trial Details:
Question: What compounds can be used to treat Crohn's disease?
Thought 1: I need to find the disease node first.
Action 1: Retrieve[Crohn's disease]
Observation 1: The ID of this node is DOID:8778.
Thought 2: Now I should find compounds that treat this disease.
Action 2: Neighbor[DOID:8778, treats]
Observation 2: The node or neighbor type does not exist. Please modify it.
Thought 3: Let me try the correct relationship type.
Action 3: Neighbor[DOID:8778, Compound-treats-Disease]
Observation 3: ['DB01014', 'DB00244', 'DB00795']
Thought 4: I need to get the names of these compounds.
Action 4: Feature[Neighbor[DOID:8778, Compound-treats-Disease], name]
Observation 4: Balsalazide, Mesalazine, Sulfasalazine
Thought 5: These are the compound names.
Action 5: Finish[Balsalazide, Mesalazine, Sulfasalazine]

Reflection:
- The main issue was using the simplified relationship 'treats' instead of 'Compound-treats-Disease'
- I should use the complete relationship names as defined in the biomedical graph schema
- The correct pattern is to use the full entity-relationship-entity format
(END OF REFLECTION)`,

      dblp: `Previous trial Details:
Question: What organization is researcher Greg Daville from?
Thought 1: I need to find the researcher and check their organization.
Action 1: Retrieve[Greg Daville]
Observation 1: The ID of this node is 53f460a7dabfaee4dc83702a.
Thought 2: Now I should check the affiliation feature.
Action 2: Feature[53f460a7dabfaee4dc83702a, affiliation]
Observation 2: The node or feature name does not exist. Please modify it.
Thought 3: Let me try with 'organization' instead.
Action 3: Feature[53f460a7dabfaee4dc83702a, organization]
Observation 3: Hove East Sussex, United Kingdom
Thought 4: The organization is Hove East Sussex, United Kingdom.
Action 4: Finish[Hove East Sussex, United Kingdom]

Reflection:
- The main issue was using 'affiliation' instead of 'organization' as the feature name
- I should verify the correct feature names for researcher nodes
- For future queries about researcher organizations, use 'organization' as the feature name
(END OF REFLECTION)`,

      goodreads: `Previous trial Details:
Question: Who is the author of the book 'The Great Gatsby'?
Thought 1: I need to find the book and check its author.
Action 1: Retrieve[The Great Gatsby]
Observation 1: The ID of this book node is 21366268.
Thought 2: Now I should check the writer feature.
Action 2: Feature[21366268, writer]
Observation 2: The node or feature name does not exist. Please modify it.
Thought 3: Let me try to find the author through neighbors.
Action 3: Neighbor[21366268, author]
Observation 3: ['3190']
Thought 4: Now I need to get the author's name.
Action 4: Feature[3190, name]
Observation 4: F. Scott Fitzgerald
Thought 5: The author is F. Scott Fitzgerald.
Action 5: Finish[F. Scott Fitzgerald]

Reflection:
- The main issue was trying to use 'writer' as a feature instead of finding author through relationships
- In the Goodreads graph, books are connected to authors via neighbor relationships
- I should use Neighbor[book_id, author] followed by Feature[author_id, name]
(END OF REFLECTION)`,

      legal: `Previous trial Details:
Question: Who are the judges involved in the opinion_cluster?
Thought 1: I need to find the opinion cluster and check its judges.
Action 1: Retrieve[opinion cluster content]
Observation 1: The ID of this node is opc-6381448.
Thought 2: Now I should check the judge feature.
Action 2: Feature[opc-6381448, judge]
Observation 2: The node or feature name does not exist. Please modify it.
Thought 3: Let me try with 'judges' (plural) instead.
Action 3: Feature[opc-6381448, judges]
Observation 3: Brown, Elkin, Fell, Mestrezat, Moschzisker, Potter, Stewart
Thought 4: These are the judges involved.
Action 4: Finish[Brown, Elkin, Fell, Mestrezat, Moschzisker, Potter, Stewart]

Reflection:
- The main issue was using 'judge' (singular) instead of 'judges' (plural)
- I should verify whether feature names are singular or plural in the legal graph schema
- For opinion clusters, the correct feature name is 'judges' in plural form
(END OF REFLECTION)`,

      test: `Previous trial Details:
Question: What is the publication year of "Advanced Graph Neural Networks"?
Thought 1: I need to find the paper and check its year.
Action 1: Retrieve[Advanced Graph Neural Networks]
Observation 1: The ID of this node is paper_001.
Thought 2: Now I should check the publication year.
Action 2: Feature[paper_001, publication_year]
Observation 2: The node or feature name does not exist. Please modify it.
Thought 3: Let me try with 'year' instead.
Action 3: Feature[paper_001, year]
Observation 3: 2023
Thought 4: The publication year is 2023.
Action 4: Finish[2023]

Reflection:
- The main issue was using 'publication_year' instead of the correct feature name 'year'
- I should check the graph schema to verify correct feature names for papers
- For paper nodes, the year feature is simply called 'year' not 'publication_year'
(END OF REFLECTION)`
    };

    return reflectExamples[this.dataset] || '';
  }

  /**
   * Format the last attempt for reflection
   */
  private formatLastAttempt(
    reasoningHistory: string, 
    question: string = 'Current question',
    header: string = 'You have attempted to answer the following question before and failed. Below is the last trial you attempted to answer the question. Additionally, in your next round of reasoning, you can directly use the information retrieved from the graph here to reduce the reasoning steps.\n'
  ): string {
    const truncatedHistory = this.truncateHistory(reasoningHistory);
    return `${header}Question: ${question}\n${truncatedHistory.trim()}\n(END PREVIOUS TRIAL)\n`;
  }

  /**
   * Format reflections list
   */
  private formatReflections(
    reflections: string[], 
    header: string = 'You have attempted to answer following question before and failed. The following reflection(s) give a plan to avoid failing to answer the question in the same way you did previously. Use them to improve your strategy of correctly answering the given question.\n'
  ): string {
    if (reflections.length === 0) {
      return '';
    }
    
    const formattedReflections = reflections
      .map(r => r.trim())
      .filter(r => r.length > 0)
      .map(r => `- ${r}`)
      .join('\n');
    
    return `${header}Reflections:\n${formattedReflections}\n`;
  }

  /**
   * Truncate history to fit within limits
   */
  private truncateHistory(history: string, maxLength: number = 2000): string {
    if (history.length <= maxLength) {
      return history;
    }
    
    const lines = history.split('\n');
    
    // Remove longest observations first
    const truncatedLines = lines.map(line => {
      if (line.includes('Observation') && line.length > 100) {
        const obsPrefix = line.split(':')[0];
        return `${obsPrefix}: [truncated observation]`;
      }
      return line;
    });
    
    return truncatedLines.join('\n');
  }

  /**
   * Get current reflection data
   */
  public getReflectionData(): ReflectionData {
    return {
      reflections: [...this.reflections],
      reflectionsStr: this.reflectionsStr,
      roundNumber: this.roundNumber
    };
  }

  /**
   * Set reflection data (useful for restoring state)
   */
  public setReflectionData(data: ReflectionData): void {
    this.reflections = [...data.reflections];
    this.reflectionsStr = data.reflectionsStr;
    this.roundNumber = data.roundNumber;
  }

  /**
   * Reset all reflection state
   */
  public resetReflections(): void {
    this.reflections = [];
    this.reflectionsStr = '';
    this.roundNumber = 1;
  }
}