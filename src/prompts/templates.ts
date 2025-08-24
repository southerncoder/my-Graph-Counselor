/**
 * Graph prompts and templates - TypeScript port of graph_prompts.py
 */

import { DatasetName } from '../types/index.js';

/**
 * Graph definitions for different datasets
 */
export const GRAPH_DEFINITIONS: Record<DatasetName, string> = {
  maple: `Definition of the graph: There are three types of nodes in the graph: paper, author and venue.
Paper nodes have features: title, abstract, year and label. Author nodes have features: name. Venue nodes have features: name.
Paper nodes are linked to their author nodes, venue nodes, reference paper nodes and cited_by paper nodes. Author nodes are linked to their paper nodes. Venue nodes are linked to their paper nodes.`,

  amazon: `Definition of the graph: There are two types of nodes in the graph: item and brand. 
Item nodes have features: title, description, price, img, category. Brand nodes have features: name. 
Item nodes are linked to their brand nodes, also_viewed_item nodes, buy_after_viewing_item nodes, also_bought_item nodes, bought_together_item nodes. Brand nodes are linked to their item nodes.`,

  biomedical: `Definition of the graph: There are eleven types of nodes in the graph: Anatomy, Biological Process, Cellular Component, Compound, Disease, Gene, Molecular Function, Pathway, Pharmacologic Class, Side Effect, Symptom.
Each node has name feature.
There are these types of edges: Anatomy-downregulates-Gene, Anatomy-expresses-Gene, Anatomy-upregulates-Gene, Compound-binds-Gene, Compound-causes-Side Effect, Compound-downregulates-Gene, Compound-palliates-Disease, Compound-resembles-Compound, Compound-treats-Disease, Compound-upregulates-Gene, Disease-associates-Gene, Disease-downregulates-Gene, Disease-localizes-Anatomy, Disease-presents-Symptom, Disease-resembles-Disease, Disease-upregulates-Gene, Gene-covaries-Gene, Gene-interacts-Gene, Gene-participates-Biological Process, Gene-participates-Cellular Component, Gene-participates-Molecular Function, Gene-participates-Pathway, Gene-regulates-Gene, Pharmacologic Class-includes-Compound.`,

  dblp: `Definition of the graph: There are three types of nodes in the graph: paper, author and venue.
Paper nodes have features: title, abstract, keywords, lang, and year. Author nodes have features: name and organization. Venue nodes have features: name.
Paper nodes are linked to their author nodes, venue nodes, reference nodes (the papers this paper cite) and cited_by nodes (other papers which cite this paper). Author nodes are linked to their paper nodes. Venue nodes are linked to their paper nodes.`,

  goodreads: `Definition of the graph: There are four types of nodes in the graph: book, author, publisher, and series. 
Book nodes have features: country_code, language_code, is_ebook, title, description, format, num_pages, publication_year, url, popular_shelves, and genres. Author nodes have features: name. Publisher nodes have features: name. Series nodes have features: title and description. 
Book nodes are linked to their author nodes, publisher nodes, series nodes and similar_books nodes. Author nodes are linked to their book nodes. Publisher nodes are linked to their book nodes. Series nodes are linked to their book nodes.`,

  legal: `Definition of the graph: There are four types of nodes in the graph: opinion, opinion_cluster, docket, and court.
Opinion nodes have features: plain_text. Opinion_cluster nodes have features: syllabus, judges, case_name, attorneys. Docket nodes have features: pacer_case_id, case_name. Court nodes have features: full_name, start_date, end_date, citation_string.
Opinion nodes are linked to their reference nodes and cited_by nodes, as well as their opinion_cluster nodes. Opinion_cluster nodes are linked to opinion nodes and docket nodes. Docket nodes are linked to opinion_cluster nodes and court nodes. Court nodes are linked to docket nodes.`,

  test: `Definition of the graph: There are three types of nodes in the graph: paper, author and venue.
The paper nodes have features: title, year, venue, authors.
The author nodes have features: name, affiliation, h_index.
The venue nodes have features: name, type, year.`
};

/**
 * Instruction templates for different reasoning strategies
 */
export const INSTRUCTION_TEMPLATES = {
  base: `You are an expert in graph-based reasoning. Answer questions using EXACTLY this format:

Thought 1: [Brief reasoning - maximum 10 words]
Action 1: [Tool to use]

Continue with Thought 2, Action 2, etc. until you reach the final answer, then:
Action X: Finish[answer]

Available tools:
- Retrieve[query]: Find the most relevant node in the graph for the given query
- Feature[node_id, feature_name]: Get the value of a specific feature for a node
- Neighbor[node_id, relation_type]: Get all neighbors of a node with a specific relation type
- Degree[node_id, relation_type]: Get the count of neighbors for a specific relation type
- Finish[answer]: Provide the final answer

You can use compound functions:
- Feature[Retrieve[query], feature_name]: Get a feature of the retrieved node
- Feature[Neighbor[node_id, relation], feature_name]: Get features of neighboring nodes

CRITICAL RULES:
1. Use ONLY the format above
2. Keep Thoughts under 10 words
3. No explanations, examples, or other text
4. Each line must start with "Thought X:" or "Action X:"
5. Do NOT include any meta-commentary about the problem
6. Start immediately with "Thought 1:" - no other text allowed

Example response format:
Thought 1: Find Samsung Galaxy Phone item node
Action 1: Retrieve[Samsung Galaxy Phone]
Thought 2: Get brand neighbor of item
Action 2: Neighbor[node_id, brand]
Thought 3: Get brand name
Action 3: Feature[brand_id, name]
Thought 4: Answer found
Action 4: Finish[Samsung]`,

  compound: `You are an expert in graph-based reasoning. Your task is to answer questions about the graph by using the available tools efficiently.

Available tools:
- Retrieve[query]: Find the most relevant node in the graph for the given query
- Feature[node_id, feature_name]: Get the value of a specific feature for a node
- Neighbor[node_id, relation_type]: Get all neighbors of a node with a specific relation type
- Degree[node_id, relation_type]: Get the count of neighbors for a specific relation type
- Finish[answer]: Provide the final answer

You can use compound functions to be more efficient:
- Feature[Retrieve[query], feature_name]: Get a feature of the retrieved node directly
- Feature[Neighbor[node_id, relation], feature_name]: Get features of all neighboring nodes
- Degree[Retrieve[query], relation_type]: Get degree of the retrieved node

IMPORTANT: You must format your response using this exact pattern:
Thought X: [Your reasoning for this step]
Action X: [The specific tool to use, e.g., Retrieve[query] or Feature[node_id, feature_name]]

Continue this pattern until you reach a final answer, then use:
Action X: Finish[your_answer]

Use compound functions when possible to reduce the number of steps. Think step by step and explore the graph efficiently.`,

  planning: `You are an expert in graph-based reasoning with planning capabilities. Your task is to answer questions about the graph by first creating a plan, then executing it step by step.

Available tools:
- Retrieve[query]: Find the most relevant node in the graph for the given query
- Feature[node_id, feature_name]: Get the value of a specific feature for a node
- Neighbor[node_id, relation_type]: Get all neighbors of a node with a specific relation type
- Degree[node_id, relation_type]: Get the count of neighbors for a specific relation type
- Finish[answer]: Provide the final answer

You can use compound functions:
- Feature[Retrieve[query], feature_name]: Get a feature of the retrieved node directly
- Feature[Neighbor[node_id, relation], feature_name]: Get features of all neighboring nodes

For each question:
1. First create a plan explaining what information you need and how to get it
2. Then execute the plan step by step
3. Update your plan if needed based on observations

Format your response as:
Plan X: [Description of what you need to do]
Thought X: [Your reasoning for this step]
Action X: [The action to take]`
};

/**
 * Reflection prompts for self-correction
 */
export const REFLECTION_PROMPTS = {
  base: `You are an expert in graph-based reasoning. Look at the question, your reasoning steps, and the answer you provided.

Question: {question}

Your reasoning:
{reasoning}

Your answer: {answer}
Correct answer: {correct_answer}

Was your answer correct? {is_correct}

Reflect on your reasoning process. What went wrong? How could you improve your approach? Provide specific feedback about:
1. Whether you retrieved the right nodes
2. Whether you extracted the right features/relationships
3. Whether you interpreted the results correctly
4. What you would do differently

Reflection:`,

  multiple: `You are an expert in graph-based reasoning. You have attempted to answer a question multiple times. Look at all your attempts and reflect on what went wrong.

Question: {question}

Your previous attempts:
{previous_attempts}

Your latest answer: {answer}
Correct answer: {correct_answer}

Was your latest answer correct? {is_correct}

Reflect on your reasoning process across all attempts. What patterns of errors do you see? What fundamental misunderstanding might you have? Provide specific feedback about:
1. Consistency issues across attempts
2. Recurring mistakes in node retrieval or feature extraction
3. Misinterpretation of graph structure or relationships
4. Better strategies for this type of question

Reflection:`,

  short_multiple: `You are an expert in graph-based reasoning. Look at your previous attempts and latest answer.

Question: {question}
Your answer: {answer}
Correct answer: {correct_answer}
Correct? {is_correct}

Previous attempts:
{previous_attempts}

What went wrong? How can you improve?

Reflection:`
};

/**
 * Format a prompt template with variables
 */
export function formatPrompt(template: string, variables: Record<string, string>): string {
  let formatted = template;
  for (const [key, value] of Object.entries(variables)) {
    const placeholder = `{${key}}`;
    formatted = formatted.replace(new RegExp(placeholder, 'g'), value);
  }
  return formatted;
}

/**
 * Get graph definition for dataset
 */
export function getGraphDefinition(dataset: DatasetName): string {
  return GRAPH_DEFINITIONS[dataset];
}

/**
 * Get instruction template
 */
export function getInstructionTemplate(strategy: string): string {
  const template = INSTRUCTION_TEMPLATES[strategy as keyof typeof INSTRUCTION_TEMPLATES];
  if (!template) {
    return INSTRUCTION_TEMPLATES.base;
  }
  return template;
}

/**
 * Get reflection prompt template
 */
export function getReflectionPrompt(type: string): string {
  const template = REFLECTION_PROMPTS[type as keyof typeof REFLECTION_PROMPTS];
  if (!template) {
    return REFLECTION_PROMPTS.base;
  }
  return template;
}

/**
 * Build full instruction for agent
 */
export function buildInstruction(dataset: DatasetName, strategy: string = 'base'): string {
  const graphDef = getGraphDefinition(dataset);
  const instruction = getInstructionTemplate(strategy);
  
  return `${graphDef}\n\n${instruction}`;
}