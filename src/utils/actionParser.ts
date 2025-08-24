/**
 * Action parsing utilities - TypeScript port of action parsing from GraphAgent.py
 */

import { GraphAction } from '../types/index.js';

export class ActionParser {
  /**
   * Parse action string into structured GraphAction
   * Handles both simple and compound actions like:
   * - Retrieve[query]
   * - Feature[nodeId, featureName] 
   * - Feature[Retrieve[query], featureName]
   * - Neighbor[nodeId, relationType]
   * - Degree[nodeId, relationType]
   * - Finish[answer]
   */
  static parseAction(actionString: string): GraphAction {
    const trimmed = actionString.trim();
    
    // Handle Finish action
    if (trimmed.startsWith('Finish[')) {
      const content = this.extractBracketContent(trimmed, 'Finish');
      return { type: 'Finish', args: [content] };
    }

    // Handle Retrieve action
    if (trimmed.startsWith('Retrieve[')) {
      const content = this.extractBracketContent(trimmed, 'Retrieve');
      return { type: 'Retrieve', args: [content] };
    }

    // Handle Feature action (can be compound)
    if (trimmed.startsWith('Feature[')) {
      const content = this.extractBracketContent(trimmed, 'Feature');
      const args = this.parseFeatureArgs(content);
      return { type: 'Feature', args };
    }

    // Handle Neighbor action (can be compound)
    if (trimmed.startsWith('Neighbor[')) {
      const content = this.extractBracketContent(trimmed, 'Neighbor');
      const args = this.parseNeighborArgs(content);
      return { type: 'Neighbor', args };
    }

    // Handle Degree action (can be compound)
    if (trimmed.startsWith('Degree[')) {
      const content = this.extractBracketContent(trimmed, 'Degree');
      const args = this.parseDegreeArgs(content);
      return { type: 'Degree', args };
    }

    throw new Error(`Unable to parse action: ${actionString}`);
  }

  /**
   * Extract content within brackets for a given action type
   */
  private static extractBracketContent(actionString: string, actionType: string): string {
    const startIndex = actionString.indexOf('[');
    if (startIndex === -1) {
      throw new Error(`No opening bracket found in action: ${actionString}`);
    }

    let bracketCount = 0;
    let endIndex = -1;

    for (let i = startIndex; i < actionString.length; i++) {
      if (actionString[i] === '[') {
        bracketCount++;
      } else if (actionString[i] === ']') {
        bracketCount--;
        if (bracketCount === 0) {
          endIndex = i;
          break;
        }
      }
    }

    if (endIndex === -1) {
      throw new Error(`No matching closing bracket found in action: ${actionString}`);
    }

    return actionString.slice(startIndex + 1, endIndex);
  }

  /**
   * Parse Feature action arguments (handles compound functions)
   */
  private static parseFeatureArgs(content: string): [string, string] {
    // Check if first argument is a compound function
    if (content.includes('Retrieve[') || content.includes('Neighbor[')) {
      const { compoundPart, remainder } = this.splitCompoundFunction(content);
      const featureName = remainder.replace(/^,\s*/, '').trim();
      return [compoundPart, featureName];
    }

    // Simple case: nodeId, featureName
    const parts = this.splitArguments(content);
    if (parts.length !== 2) {
      throw new Error(`Feature action requires exactly 2 arguments, got: ${content}`);
    }
    return [parts[0].trim(), parts[1].trim()];
  }

  /**
   * Parse Neighbor action arguments (handles compound functions)
   */
  private static parseNeighborArgs(content: string): [string, string] {
    // Check if first argument is a compound function
    if (content.includes('Retrieve[')) {
      const { compoundPart, remainder } = this.splitCompoundFunction(content);
      const relationType = remainder.replace(/^,\s*/, '').trim();
      return [compoundPart, relationType];
    }

    // Simple case: nodeId, relationType
    const parts = this.splitArguments(content);
    if (parts.length !== 2) {
      throw new Error(`Neighbor action requires exactly 2 arguments, got: ${content}`);
    }
    return [parts[0].trim(), parts[1].trim()];
  }

  /**
   * Parse Degree action arguments (handles compound functions)
   */
  private static parseDegreeArgs(content: string): [string, string] {
    // Check if first argument is a compound function
    if (content.includes('Retrieve[')) {
      const { compoundPart, remainder } = this.splitCompoundFunction(content);
      const relationType = remainder.replace(/^,\s*/, '').trim();
      return [compoundPart, relationType];
    }

    // Simple case: nodeId, relationType
    const parts = this.splitArguments(content);
    if (parts.length !== 2) {
      throw new Error(`Degree action requires exactly 2 arguments, got: ${content}`);
    }
    return [parts[0].trim(), parts[1].trim()];
  }

  /**
   * Split compound function from remainder
   * E.g., "Retrieve[query], featureName" -> { compoundPart: "Retrieve[query]", remainder: "featureName" }
   */
  private static splitCompoundFunction(content: string): { compoundPart: string; remainder: string } {
    let bracketCount = 0;
    let splitIndex = -1;

    for (let i = 0; i < content.length; i++) {
      if (content[i] === '[') {
        bracketCount++;
      } else if (content[i] === ']') {
        bracketCount--;
        if (bracketCount === 0) {
          // Found the end of the compound function
          splitIndex = i + 1;
          break;
        }
      }
    }

    if (splitIndex === -1) {
      throw new Error(`Invalid compound function: ${content}`);
    }

    const compoundPart = content.slice(0, splitIndex);
    const remainder = content.slice(splitIndex);

    return { compoundPart, remainder };
  }

  /**
   * Split arguments by commas, respecting nested brackets
   */
  private static splitArguments(content: string): string[] {
    const args: string[] = [];
    let current = '';
    let bracketCount = 0;

    for (let i = 0; i < content.length; i++) {
      const char = content[i];
      
      if (char === '[') {
        bracketCount++;
        current += char;
      } else if (char === ']') {
        bracketCount--;
        current += char;
      } else if (char === ',' && bracketCount === 0) {
        args.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    if (current.trim()) {
      args.push(current.trim());
    }

    return args;
  }

  /**
   * Extract multiple actions from a single line (handles comma-separated actions)
   */
  static parseMultipleActions(actionString: string): GraphAction[] {
    const actions: GraphAction[] = [];
    
    // Split by commas that are not inside brackets
    const actionStrings = this.splitActionString(actionString);
    
    for (const actionStr of actionStrings) {
      const trimmed = actionStr.trim();
      if (trimmed) {
        actions.push(this.parseAction(trimmed));
      }
    }

    return actions;
  }

  /**
   * Split action string by top-level commas
   */
  private static splitActionString(actionString: string): string[] {
    const parts: string[] = [];
    let current = '';
    let bracketCount = 0;

    for (let i = 0; i < actionString.length; i++) {
      const char = actionString[i];
      
      if (char === '[') {
        bracketCount++;
        current += char;
      } else if (char === ']') {
        bracketCount--;
        current += char;
      } else if (char === ',' && bracketCount === 0) {
        parts.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    if (current.trim()) {
      parts.push(current.trim());
    }

    return parts;
  }

  /**
   * Check if an action is a compound action
   */
  static isCompoundAction(action: GraphAction): boolean {
    if (action.type === 'Feature' || action.type === 'Neighbor' || action.type === 'Degree') {
      const firstArg = action.args[0];
      return firstArg.includes('Retrieve[') || firstArg.includes('Neighbor[');
    }
    return false;
  }

  /**
   * Format action for display/logging
   */
  static formatAction(action: GraphAction): string {
    return `${action.type}[${action.args.join(', ')}]`;
  }
}