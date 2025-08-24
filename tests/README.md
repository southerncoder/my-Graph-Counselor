# Tests Directory

This directory contains all test files for the **Graph-Counselor JavaScript/TypeScript implementation** (primary implementation).

## Test Categories

### Integration Tests
- `test-all-datasets-integration.js` - Comprehensive integration test for all datasets
- `test-comprehensive-integration.js` - Full pipeline integration test
- `integration-test.js` - Basic integration test
- `simple-integration-test.js` - Simplified integration test
- `test-simplified-integration.js` - Another simplified integration test

### Component Tests
- `test-evaluation-system.js` - Tests for the evaluation and metrics system
- `test-model-providers.js` - Tests for model provider integrations
- `test-lmstudio-api.js` - Specific tests for LM Studio API integration
- `test-reflection.js/.ts` - Tests for the reflection system
- `sophisticated-reflection-test.js/.ts` - Advanced reflection system tests

### CLI Tests
- `test-cli.js` - Command-line interface tests
- `test-complete-cli-workflow.js` - Complete CLI workflow validation

### Data Loading Tests
- `test-real-data-loading.js` - Tests for dataset loading and processing
- `test-legal-only.js` - Specific tests for legal dataset edge cases

### Integration with External Systems
- `test-real-model-integration.js` - Tests for real model provider integration

### Test Utilities
- `test-utils/` - Shared utilities and helpers for tests
- `test-config.json` - Test configuration file

## Running Tests

### NPM Scripts (Recommended)
```bash
npm run test:integration    # CLI workflow test
npm run test:all           # All datasets integration test  
npm run test:evaluation    # Evaluation system test
npm run validate           # Validation script
```

### Direct Execution
Most tests can also be run directly with Node.js:

```bash
node tests/test-complete-cli-workflow.js
node tests/test-evaluation-system.js
node tests/test-all-datasets-integration.js
```

## Notes

- Tests are designed for the primary JavaScript/TypeScript implementation
- Some tests require LM Studio to be running with models loaded for full functionality
- The Python reference implementation has its own testing in `py-reference/`
- Always run `npm run build` before running tests to ensure latest code is compiled