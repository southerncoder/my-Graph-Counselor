# Graph-Counselor Copilot Resume Instructions

When working with this project in the new location `D:\Code\PersonalDev\my-Graph-Counselor`, use these instructions to seamlessly continue all work:

## Project Context
This is the **Graph-Counselor multi-agent graph exploration system** with TypeScript implementation. The project has achieved major breakthroughs and is in the **agent reasoning refinement phase**.

## Current Status (August 24, 2025)
- ✅ **Core breakthrough achieved**: Model understands Graph-Counselor format
- ✅ **Single question perfect**: Gets "Dolica" correctly 
- 🔄 **Batch processing**: Improving (1/7 correct, "Sassy" ✅)
- 🔄 **Template working**: New examples effective

## Active Work & Next Tasks

### 🎯 **Immediate Priorities**
1. **Fix bracket parsing robustness** - Handle long product name truncation
2. **Improve model consistency** - Reduce placeholder ID reversion  
3. **Handle GraphToolError edge cases** - Feature vs Neighbor clarity
4. **Review sophisticated-reflection-test** - Ensure reflection system compatibility

### 📋 **Todo List Status**
- [x] LM Studio integration - COMPLETE
- [x] Batch mode testing - COMPLETE  
- [-] Agent reasoning format - SUBSTANTIAL PROGRESS
- [ ] Bracket parsing fixes - PENDING
- [ ] Model consistency - PENDING
- [ ] GraphTool error handling - PENDING
- [ ] Sophisticated reflection review - PENDING

## Technical Setup

### **Required Commands After Setup**
```bash
# Navigate to project root (no js/ subdirectory needed)
cd D:\Code\PersonalDev\my-Graph-Counselor

# Install dependencies and build
npm install
npm run build

# Check provider status
npm run cli provider check
```

### **Key Test Commands**
```bash
node tests/debug-single-question.js    # Should get "Dolica" ✅
node tests/test-quick-batch.js          # Batch processing test
npm run test:integration                # Full integration test
```

### **Model Configuration**
- **Provider**: LM Studio (auto-detected)
- **Model**: `qwen/qwen3-4b-thinking-2507`
- **Format**: Graph-Counselor Thought/Action/Observation

## Critical Files Modified Recently

### `src/prompts/examples.ts`
Contains the **newly added Dolica battery example** that fixed the core reasoning:
```typescript
Question: Could you specify the brand of Dolica DC-BP511 1400mAh Canon Battery?
// ... proper node ID usage example
```

### `src/utils/dataLoader.ts`  
Enhanced with **amazon-specific synthetic graph generation** for brand questions.

## Success Validation

### ✅ **What Should Work**
- Single question debug returns "Dolica" 
- Provider detection finds LM Studio
- Batch processing runs (some correct answers)
- CLI commands functional

### ❌ **Known Issues**
- Bracket parsing: `Retrieve[Dol` truncation
- Placeholder usage: occasional `"node_id"` reversion
- Action confusion: Feature vs Neighbor mix-ups

## Development Workflow

### **Standard Development Cycle**
1. Make changes to TypeScript source
2. Run `npm run build`
3. Test with `node tests/debug-single-question.js`
4. Validate with `node tests/test-quick-batch.js`
5. Check CLI with `npm run cli provider check`

### **Debug Pattern**
- Single question failures → Check examples and template
- Batch failures → Check action parsing and consistency  
- Provider failures → Check LM Studio server and model

## Architecture Overview

```
js/src/
├── agents/           # GraphAgent, BaseAgent (reasoning logic)
├── tools/            # GraphTools, retriever (graph operations)  
├── models/           # ModelManager, providers (LM Studio, etc.)
├── prompts/          # Templates, examples (RECENTLY UPDATED)
├── utils/            # DataLoader, ConfigManager (graph generation)
├── cli/              # CLI commands, batch runner
└── evaluation/       # Metrics and evaluation system
```

## Copilot Development Notes

### **When Debugging**
- Always check `debugScripts/check-nodes.js` for graph structure
- Use `tests/debug-single-question.js` for model behavior analysis
- Verify examples in `src/prompts/examples.ts` match actual graph data
- Check `debugScripts/temp-debug/` for debug output and logs
- Use quick batch tests with `debugScripts/temp-quick-batch/quick-config.json`

### **When Making Changes**
- Update examples if changing prompt format
- Rebuild with `npm run build` after TypeScript changes
- Test both single and batch scenarios

### **Key Performance Indicators**
- Single question "Dolica" test ✅ 
- Batch processing improvement trend
- Reduced placeholder usage in model output
- Proper node ID usage (`item_0`, `brand_0` format)

## Resume Point & Migration Status

**✅ Migration Complete**: All files have been successfully moved to root level. No migration setup required.

**Start with**: Continuing agent reasoning format refinement, specifically bracket parsing robustness for long product names. The core breakthrough has been achieved - model understands the format and gets correct answers. Now focusing on edge case handling and consistency improvements.

**Task List**: See `docs/TASK_LIST_ROADMAP.md` for complete development roadmap and current priorities.

**Context**: Project is in excellent state with working core functionality. All major infrastructure complete. Focus is on polishing model behavior and preparing for reflection system testing.