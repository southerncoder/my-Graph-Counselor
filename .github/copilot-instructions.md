# Graph-Counselor: Multi-Agent Graph Exploration System

## Architecture Overview

This is a research project implementing **multi-agent synergy for adaptive graph exploration** with three core agent types:
- **Planning Agent**: Strategic query decomposition and reasoning 
- **Thought Agent**: Intermediate reflection and self-correction
- **Execution Agent**: Graph tool interaction and knowledge retrieval

**Primary Implementation**: The project is now **JavaScript/TypeScript-first** with a complete production-ready system at the root level.

**Reference Implementation**: The original Python research implementation is preserved in `py-reference/` for validation and comparison.

**Current Status**: The JavaScript/TypeScript implementation is complete and production-ready with comprehensive testing, evaluation systems, CLI interface, and organized project structure.

### Core Multi-Agent Pattern
The system uses a **reflection-based iterative reasoning** pattern:
1. **Plan** → Generate exploration strategy  
2. **Execute** → Use graph tools (Retrieve, Feature, Neighbor, Degree)
3. **Reflect** → Self-assess and correct failures
4. **Iterate** → Repeat until answer found or max steps reached

## Key Components

### JavaScript/TypeScript Implementation (Primary - Root Level)
- `src/agents/baseAgent.ts` - Base agent with async reasoning loop
- `src/agents/graphAgent.ts` - Core graph reasoning agent
- `src/agents/graphReflectAgent.ts` - Reflection-enabled agent
- `src/tools/graphTools.ts` - Graph operations and node access
- `src/tools/retriever.ts` - Semantic search with embeddings
- `src/tools/actionExecutor.ts` - Action parsing and execution
- `src/utils/dataLoader.ts` - Dynamic dataset loading with mapping support
- `src/utils/configManager.ts` - Configuration management and CLI integration
- `src/utils/providerChecker.ts` - Model provider detection and fallback logic
- `src/models/modelManager.ts` - Multi-provider model integration (OpenAI, Ollama, vLLM, LM Studio)
- `src/evaluation/` - Complete evaluation system with metrics and LLM-based evaluation
- `src/cli/` - Commander-based CLI for experiment orchestration and analysis

### Python Reference Implementation (`py-reference/`)
- `py-reference/Graph-Counselor/code/GraphAgent.py` - Base agent with core reasoning loop
- `py-reference/Graph-Counselor/code/GraphReflectAgent.py` - Adds reflection capabilities  
- `py-reference/Graph-Counselor/code/GraphAgent_Plan_Reflect_vllm.py` - Full planning + reflection system
- `py-reference/Graph-Counselor/code/*_vllm.py` variants - vLLM-optimized versions for large models

**Project Organization (Current)**:
```
Graph-Counselor/
├── src/                     # 🎯 Primary TypeScript source code
├── tests/                   # All test files and utilities  
├── docs/                    # Documentation and summaries
├── scripts/                 # Standalone utility scripts
├── reports/                 # Generated results and reports
├── debugScripts/           # Debug utilities
├── data/                   # Graph datasets
├── py-reference/           # 📚 Original Python implementation
├── dist/                   # Compiled JavaScript output
└── package.json            # Main project configuration
```

### Graph Tools (`tools/`)
- `Retrieve[keyword]` - Semantic search over graph nodes
- `Feature[node_id, feature_name]` - Extract node attributes 
- `Neighbor[node_id, relation_type]` - Find connected nodes
- `Degree[node_id, relation_type]` - Count neighbors
- **Compound functions**: `Feature[Retrieve[keyword], feature]` for chained operations

### Execution Flow (`py-reference/run.py`)
Key configuration switches for the Python reference implementation:
- `reflexion_strategy`: "None"|"Reflexion"|"Last_attempt_and_Reflexion"
- `compound_strategy`: "None"|"compound"|"plan_compound"|"plan"
- `llm_way`: "vllm"|"transformer" (affects model loading)
- `judge_correct`: "llm"|"groundtruth" (answer validation)

### Execution Flow (JavaScript - Primary)
Key commands for the main implementation:
```bash
# Build and run experiments
npm run build
npm run cli experiment run --dataset amazon --provider lmstudio

# Testing and validation
npm run test:integration    # CLI workflow test
npm run test:all           # All datasets integration test  
npm run test:evaluation    # Evaluation system test

# Configuration and analysis
npm run cli config show    # Show current configuration
npm run cli provider check # Check available providers
npm run cli evaluate       # Run evaluation system
```

## Development Patterns

### Model Integration
The system supports multiple LLM backends via strategy pattern:
```python
# Python: OpenAI models: Use ChatOpenAI with tiktoken encoding
# Python: Local models: Use HuggingFace transformers with custom formatting
# Python: vLLM: Use API server endpoints for high-throughput inference
```
```typescript
// TypeScript: ModelManager with provider plugins
// Supports: OpenAI, Ollama, vLLM, LM Studio, Mock providers (test-only)
// Auto-detection and fallback handling built-in
```

### TypeScript Development Best Practices
- **Always use absolute paths** for imports with `.js` extension (ESM compatibility)
- **Async/await patterns** for all model interactions and file operations
- **Error handling with retry logic** for model provider failures
- **Type safety first**: Define interfaces for all data structures
- **Modular architecture**: Separate concerns (agents, tools, models, utils)
- **Dynamic loading**: Avoid hardcoded configurations, use file-based config
- **Integration testing**: Test complete pipelines with real data

### Configuration Management
- **Python**: Hardcoded configurations in the main files
- **TypeScript**: Dynamic loading from dataset-local files
- **Best Practice**: Always use the TypeScript pattern for new features
- **Migration Path**: Move Python hardcoded configs to local files when possible

### Dataset Structure
Each dataset has standardized components in `data/processed_data/{dataset}/`:
- `data.json` - Question-answer pairs with qid, question, answer
- `graph.json` - Graph structure with {node_type}_nodes format (often missing, handled by synthetic generation)
- `mapping.json` - **NEW**: Dataset-local node text key mappings (replaces hardcoded NODE_TEXT_KEYS)

### Dynamic Configuration System (TypeScript)
The TypeScript implementation uses **dataset-local configuration** instead of hardcoded mappings:
```typescript
// Each dataset has its own mapping.json:
{
  "nodeTextKeys": {
    "paper": "title",
    "author": "name", 
    "venue": "name"
  },
  "description": "Dataset description",
  "version": "1.0"
}
```
- **DataLoader** dynamically loads mappings from `mapping.json` files
- **GraphTools** accepts nodeTextKeys as constructor parameter
- **No hardcoded configurations** in the main codebase

### Running Experiments
Use the standardized script pattern:
```bash
# JavaScript Implementation (Primary)
npm install                      # Install dependencies
npm run build                    # Compile TypeScript

# CLI Commands (preferred method)
npm run cli experiment run       # Run experiments via CLI
npm run cli config show          # Show current configuration
npm run cli provider check       # Check available providers
npm run cli dataset list         # List available datasets
npm run cli evaluate             # Run evaluation system

# Direct execution (legacy)
node dist/main.js               # Run experiment directly

# Testing
npm run test:integration        # CLI workflow test
npm run test:all               # All datasets integration test  
npm run test:evaluation        # Evaluation system test
npm run validate               # Validation script

# Python Implementation (Reference - py-reference/)
cd py-reference
# 1. Start vLLM servers on different ports
# 2. Configure model versions and strategies  
# 3. Run across datasets: amazon, biomedical, dblp, goodreads, legal, maple
# 4. Evaluate with eval_Llama.py / eval_Qwen.py
bash scripts/run_Graph-Counselor.sh
```

## Critical Implementation Details

### Action Parsing
The system uses regex-based action parsing with specific format requirements:
- Actions must follow `ActionType[arguments]` pattern
- Compound actions are parsed recursively using `split_compound_func()`
- Multiple actions per step supported via `get_action_list()`

### Reflection Mechanism  
Reflection prompts are dataset-aware and use few-shot examples:
- `reflect_prompt`: "base"|"multiple"|"short_multiple" variants
- Reflections inject failure analysis into next reasoning attempt
- Max reflection rounds controlled by `max_reflect` parameter

### Memory Management
Long reasoning chains are truncated using:
- Token counting via model-specific encoders
- Context length limits (typically 10K tokens for prompt content)
- Agent halts when `max_steps` exceeded or context limit reached

## Testing & Evaluation

### Python Testing (Reference - py-reference/)
```bash
# Setup environment
cd py-reference
conda activate graphcounselor

# Run single dataset
bash scripts/run_Graph-Counselor.sh  

# Full evaluation pipeline
bash eval.sh
```

### JavaScript Testing (Primary)
```bash
# Build and compile
npm run build

# Testing via organized scripts
npm run test:integration        # CLI workflow test
npm run test:all               # All datasets integration test  
npm run test:evaluation        # Evaluation system test
npm run validate               # Port validation script

# Direct test execution (from tests/ directory)
node tests/test-all-datasets-integration.js      # All datasets
node tests/simple-integration-test.js            # Basic functionality
node tests/test-real-model-integration.js        # With real models
node tests/test-evaluation-system.js             # Evaluation system

# Evaluation and reporting
npm run evaluate               # Evaluation CLI
node scripts/evaluate.js      # Direct evaluation script
```

### Key Metrics
- **Correctness**: Exact match between predicted and ground truth answers
- **Efficiency**: Steps to solution, reflection rounds needed
- **Round-wise analysis**: Tracking which reflection iteration succeeded

### Debugging
- Individual question logs saved to `results/{model}/{strategy}/logs/{qid}.txt`
- Server logs in `scripts/server*.log` for vLLM debugging
- Use IPython embed points for interactive debugging

## TypeScript Implementation Guide

### Architecture Principles
- **Separation of Concerns**: Clear boundaries between agents, tools, models, and utilities
- **Dynamic Configuration**: No hardcoded dataset configurations; everything loaded from files
- **Type Safety**: Comprehensive TypeScript interfaces for all data structures
- **Error Resilience**: Graceful handling of missing files, network failures, and malformed data
- **Async/Await**: All file I/O and model calls use modern async patterns

### File Organization
```
Graph-Counselor/
├── src/                     # Source code
│   ├── agents/              # Agent implementations
│   ├── tools/               # Graph operations and retrieval
│   ├── models/              # Model provider abstractions
│   ├── utils/               # Utilities (DataLoader, ConfigManager)
│   ├── prompts/             # Template and example management
│   ├── types/               # TypeScript interfaces
│   ├── evaluation/          # Metrics and evaluation system
│   ├── cli/                 # CLI commands and orchestration
│   └── runner/              # Experiment orchestration
├── tests/                   # All test files and utilities
│   ├── test-*.js            # Integration and component tests
│   ├── test-utils/          # Test helper utilities
│   └── README.md            # Test documentation
├── docs/                    # Project documentation and summaries
├── scripts/                 # Standalone utility scripts
├── reports/                 # Generated results and reports
├── debugScripts/           # Debug utilities
└── dist/                   # Compiled output
```

### Key Implementation Patterns

#### Dynamic Data Loading
```typescript
// DataLoader automatically discovers datasets and loads mappings
const dataLoader = new DataLoader();
const result = await dataLoader.loadDataset('amazon');
// result contains: graphData, questions, nodeTextKeys, dataset
```

#### Provider-Agnostic Model Integration  
```typescript
// ModelManager handles multiple providers with fallback
const modelManager = new ModelManager();
const provider = await modelManager.getProvider('openai');
const response = await provider.complete(prompt);
```

#### Configuration-Free Graph Tools
```typescript
// GraphTools accepts mapping dynamically, no hardcoded configs
const graphTools = new GraphTools(graphData, nodeTextKeys, dataset);
const nodeText = graphTools.getNodeText(nodeId);
```

### Testing Strategy
- **Unit Tests**: Individual component validation
- **Integration Tests**: End-to-end pipeline testing with real data
- **Mock Providers**: Deterministic testing without external dependencies (test-only)
- **Cross-Dataset Validation**: All datasets tested automatically
- **Real Model Testing**: Optional tests with actual model providers
- **Evaluation System**: Comprehensive metrics with exact match, BLEU, ROUGE, LLM-based evaluation

### Development Workflow
1. **Always run `npm run build`** after TypeScript changes
2. **Test with mock providers first** before using real models
3. **Use integration tests** to validate complete pipelines
4. **Check all datasets** when making core changes
5. **Follow async/await patterns** for all I/O operations

### Error Handling Patterns
- **Graceful degradation**: Fallback to defaults when files missing
- **Retry logic**: Automatic retries for transient failures
- **Comprehensive logging**: Detailed error messages with context
- **Validation**: Type checking and data structure validation
- **Recovery**: Continue processing when individual items fail

## Current Development Status

### Completed Features (August 2025)
- ✅ **Complete TypeScript Port**: Full feature parity with Python implementation
- ✅ **CLI Interface**: Commander-based CLI for experiment orchestration and analysis
- ✅ **Dynamic Configuration**: Dataset-local mapping.json files replace hardcoded configs
- ✅ **Evaluation System**: Comprehensive metrics with exact match, BLEU, ROUGE, LLM-based evaluation
- ✅ **Provider Integration**: OpenAI, Ollama, vLLM, LM Studio with auto-detection and fallback
- ✅ **Test Suite**: Integration tests for all datasets and providers with mock provider support
- ✅ **Project Organization**: Clean folder structure with tests/, docs/, scripts/, reports/
- ✅ **Error Handling**: Robust retry logic, graceful degradation, comprehensive validation

### Active Development Areas
- 🔄 **CLI Enhancements**: Batch processing, progress monitoring, visualization
- 🔄 **Performance Optimization**: Memory usage, inference speed, caching strategies
- 🔄 **Advanced Analytics**: Result visualization, trend analysis, comparative studies

### Provider Support Status
- **OpenAI**: ✅ Fully supported with API key authentication
- **LM Studio**: ✅ Local inference with auto-detection and fallback to mock
- **Ollama**: ✅ Local models with endpoint detection
- **vLLM**: ✅ High-throughput inference servers
- **Mock Provider**: ✅ Test-only deterministic responses (strict separation)

### Critical Implementation Notes
- **Mock Provider**: Strictly limited to test environments only
- **Dynamic Mappings**: All dataset configurations loaded from mapping.json files
- **Error Resilience**: System handles missing files, network failures, malformed data
- **Type Safety**: Comprehensive TypeScript interfaces throughout codebase

## Common Gotchas

- **vLLM server startup**: Wait for 300s+ before making requests
- **Token limits**: Different models have different max context lengths
- **Graph node IDs**: Must use exact string matching from graph.json
- **Reflection strategy**: "None" disables reflection entirely
- **Model paths**: Update paths in scripts for your model locations
- **TypeScript imports**: Always use `.js` extension for local imports (ESM requirement)
- **Dynamic configurations**: Never hardcode dataset mappings, use mapping.json files
- **Missing graph.json**: System handles this gracefully with synthetic generation
- **Windows paths**: Use forward slashes or path.join() for cross-platform compatibility
- **Mock Provider**: Only available in test mode - never in production
- **File Organization**: Use organized folder structure (tests/, docs/, scripts/, reports/)
- **CLI vs Direct**: Prefer CLI commands over direct node execution for consistency

## Quick Start Guide

### Initial Setup
```bash
npm install
npm run build
```

### Running Tests
```bash
npm run test:integration    # Quick workflow validation
npm run test:all           # All datasets comprehensive test
npm run test:evaluation    # Evaluation system test
```

### Running Experiments
```bash
npm run cli experiment run --dataset amazon --provider lmstudio
npm run cli config show                    # View current config
npm run cli provider check                 # Check available providers
npm run cli evaluate                       # Run evaluation
```

### Development Workflow
1. Make TypeScript changes in `src/`
2. Run `npm run build` to compile
3. Test with `npm run test:integration`
4. Validate with specific dataset tests
5. Use CLI for experiments and evaluation