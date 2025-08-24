
<div align="center">
   
## Graph Counselor: Adaptive Graph Exploration via Multi-Agent Synergy 
🏆 **ACL 2025 Main Conference Paper**  

[![arXiv](https://img.shields.io/badge/arXiv-2506.03939-b31b1b.svg?style=for-the-badge)](https://arxiv.org/pdf/2506.03939)

_Junqi Gao <sup>1,2</sup>, Xiang Zou <sup>2</sup>, Ying Ai <sup>3</sup>, Dong Li <sup>1,2,†</sup>, Yichen Niu <sup>3</sup>, Biqing Qi <sup>1,†</sup>, Jianxing Liu <sup>3</sup>_

<sup>1</sup> _Shanghai Artificial Intelligence Laboratory_

<sup>2</sup> _School of Mathematics, Harbin Institute of Technology_

<sup>3</sup> _Department of Control Science and Engineering, Harbin Institute of Technology_

_<sup>†</sup> Corresponding Authors_

![](assets/main.PNG)

</div>

### ✨ Key Features

🧠 Multi-Agent Synergy: Planning, Thought, and Execution agents for optimized reasoning

🌐 Adaptive Graph Exploration: Dynamic retrieval strategies for complex knowledge graphs

🔍 Self-Reflection: Multi-perspective analysis for improved accuracy



## 🏗️ **JavaScript Implementation (Primary)**

This project is now primarily focused on the **JavaScript/TypeScript implementation** with a complete production-ready multi-agent system.

### ⚙️ Installation
```bash
# Install Node.js dependencies
npm install

# Build TypeScript
npm run build
```

### 🚀 Quick Start

1. **Download graph data** [here](https://drive.google.com/drive/folders/1DJIgRZ3G-TOf7h0-Xub5_sE4slBUEqy9?usp=share_link) and save to `data/processed_data/{data_name}`

2. **Run experiments via CLI**:
   ```bash
   # Check available providers
   npm run cli provider check
   
   # Run single experiment
   npm run cli experiment run --dataset amazon --provider lmstudio
   
   # Create and run batch experiments
   npm run cli batch --create-sample batch-config.json
   npm run cli batch -c batch-config.json
   
   # Generate visualization reports
   npm run cli visualize -f results.jsonl --format html --open
   
   # Evaluate results
   npm run cli evaluate
   ```

3. **Test the system**:
   ```bash
   npm run test:integration    # Quick workflow validation
   npm run test:all           # All datasets comprehensive test
   ```

### 🔧 **Configuration Options**

```bash
--dataset DATASET              Target dataset (maple, amazon, biomedical, dblp, goodreads, legal)
--model MODEL                  Model name (gpt-4, gpt-3.5-turbo, llama-2-7b, etc.)
--model-provider PROVIDER      Model provider (openai, vllm, huggingface, mock)
--reflexion-strategy STRATEGY  Reflection strategy (None, Reflexion, Last_attempt_and_Reflexion)
--compound-strategy STRATEGY   Compound strategy (None, compound, plan_compound, plan)
--max-steps STEPS             Maximum reasoning steps per question
--max-reflections REFS        Maximum reflection iterations
--zero-shot                   Use zero-shot prompting (no examples)
--judge-correct METHOD        Correctness evaluation method (groundtruth, llm)
--save-path PATH              Output path for results
--logs-dir DIR                Directory for detailed logs
```

### 📊 **Agent Types**

- **GraphAgent**: Core graph exploration and reasoning with step-by-step reasoning, graph action execution, and answer synthesis
- **GraphReflectAgent**: Self-correcting agent with reflection capabilities, error detection, strategy adjustment, and iterative improvement

### 🛠️ **Graph Operations**

- **Retrieve**: Find nodes by name or description using semantic search
- **Feature**: Extract node attributes and properties 
- **Neighbor**: Discover connected nodes and relationships
- **Degree**: Count neighbors and relationship connections
- **Compound Functions**: Chain operations like `Feature[Retrieve[keyword], feature]`

### 📁 Project Structure
```
Graph-Counselor/
├── src/                     # 🎯 Primary TypeScript implementation
│   ├── agents/              # Multi-agent reasoning system
│   │   ├── baseAgent.ts     # Base agent with reasoning loop
│   │   ├── graphAgent.ts    # Main graph exploration agent
│   │   └── graphReflectAgent.ts  # Reflection-enabled agent
│   ├── tools/               # Graph operations and retrieval
│   │   ├── graphTools.ts    # Graph operations and queries
│   │   ├── retriever.ts     # Semantic search and retrieval
│   │   └── actionExecutor.ts # Action parsing and execution
│   ├── models/              # Model provider abstractions
│   │   └── providers/       # OpenAI, LM Studio, Ollama, vLLM
│   ├── cli/                 # Command-line interface
│   │   ├── index.ts         # Main CLI with all commands
│   │   ├── batchRunner.ts   # Batch experiment execution engine
│   │   └── visualizationGenerator.ts # Report and chart generation
│   ├── evaluation/          # Comprehensive evaluation system
│   │   ├── metrics.ts       # BLEU, ROUGE, exact match metrics
│   │   ├── llmEvaluator.ts  # LLM-based evaluation
│   │   └── evaluator.ts     # Main evaluation orchestrator
│   ├── prompts/             # Prompt templates and examples
│   ├── types/               # TypeScript type definitions
│   └── utils/               # Utilities (DataLoader, ConfigManager)
├── tests/                   # All test files and utilities
├── docs/                    # Documentation and summaries
├── scripts/                 # Utility scripts
├── reports/                 # Generated results and reports
├── debugScripts/            # Debug utilities and temporary experiment data
├── data/                    # Graph datasets
├── py-reference/            # 📚 Original Python implementation (reference)
└── package.json             # Main project configuration
```

### 🚧 **Current Status**

✅ **Complete Features:**
- Full TypeScript implementation with feature parity to Python
- Complete CLI with experiment, batch processing, and evaluation commands
- Comprehensive visualization and reporting system
- All datasets supported with dynamic node text key mappings
- LM Studio, OpenAI, Ollama, vLLM provider integrations
- Comprehensive evaluation system (exact match, BLEU, ROUGE, LLM-based)
- Robust test suite with integration and component tests
- Production-ready error handling and configuration management

🔄 **Recently Completed:**
- ✅ **Batch Experiments**: Multi-dataset/model/strategy batch processing with parallel execution
- ✅ **Visualization System**: HTML, Markdown, JSON reports with interactive charts
- ✅ **Advanced Analysis Framework**: Foundation for statistical analysis and comparisons
- ✅ **Enhanced CLI**: Batch, visualization, and analysis commands
- ✅ **Provider Auto-Detection**: Automatic model provider discovery

## 🐍 **Python Reference Implementation**

The original Python implementation is preserved in `py-reference/` for reference and research validation.

### Python Setup (Reference Only)
```bash
# Navigate to reference implementation
cd py-reference

# Setup Python environment
conda create -n graphcounselor python=3.8.1
conda activate graphcounselor
conda install pytorch1.12.1 torchvision0.13.1 torchaudio==0.12.1 cudatoolkit=11.3 -c pytorch
conda install -c pytorch -c nvidia faiss-gpu=1.7.4
conda install -c conda-forge langchain0.1.0 langchain-core0.1.7 langchain-community==0.0.9
conda install -c conda-forge openai1.6.1 scikit-learn1.3.2 sentence-transformers==2.2.2
conda install -c conda-forge transformers4.36.2 datasets2.16.1
conda install jsonlines tiktoken networkx IPython
pip install evaluate absl-py rouge_score

# Run reference implementation
bash scripts/run_Graph-Counselor.sh
```


### 📚 Citation
```
@article{gao2025graphcounselor,
  title={Graph Counselor: Adaptive Graph Exploration via Multi-Agent Synergy},
  author={Junqi Gao and Xiang Zou and Ying Ai and Dong Li and Yichen Niu and Biqing Qi and Jianxing Liu},
  journal={arXiv preprint arXiv:2506.03939},
  year={2025},
  url={https://arxiv.org/abs/2506.03939}
}
```

### 📁 **Data Format**

#### Questions File (`data.json`)
```json
[
  {
    "qid": "question_001",
    "question": "What is the publication year of paper X?",
    "answer": "2023"
  }
]
```

#### Graph File (`graph.json`)
```json
{
  "paper": {
    "paper_001": {
      "title": "Example Paper",
      "year": "2023",
      "venue": "Example Conference"
    }
  }
}
```

### 🔍 **Development and Debugging**

```bash
# Enable detailed logging
npm run cli experiment run --logs-dir ./logs --dataset maple

# Mock mode for testing
npm run cli experiment run --model-provider mock --dataset maple

# Development mode with limited steps
npm run cli experiment run --dataset maple --max-steps 5
```

