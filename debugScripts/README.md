# Debug Scripts for Graph-Counselor TypeScript Implementation

This folder contains debugging and testing scripts used during development and troubleshooting, as well as temporary experiment data and configurations.

## Folder Structure

### Debug Scripts
All debugging and testing utilities for development and troubleshooting.

### Temporary Experiment Data
- **`temp-debug/`** - Temporary debug output and logs
- **`temp-quick-batch/`** - Quick batch test configurations and results
- **`temp-sophisticated-batch/`** - Comprehensive batch test configurations and results
- **`test-batch-config.json`** - Main test batch configuration file

## Scripts Overview

### LM Studio Debugging
- **`debug-lmstudio-endpoint.js`** - Comprehensive debugging of LM Studio API endpoints
  - Tests server availability, models endpoint, and chat completions
  - Validates LM Studio provider integration
  - Useful for diagnosing LM Studio connection issues

- **`debug-request-formats.js`** - Tests different request formats to LM Studio
  - Compares minimal vs full parameter requests
  - Identifies which parameters might cause LM Studio warnings
  - Helps optimize request format for better compatibility

- **`debug-lmstudio-call.js`** - Simple test of LM Studio API with specific models
  - Tests specific model responses (like qwen/qwen3-14b)
  - Inspects response format and content fields
  - Useful for understanding model-specific behavior

- **`test-optimized-provider.js`** - Tests the optimized LM Studio provider
  - Validates provider improvements and response handling
  - Tests multiple models to compare behavior
  - Confirms reduced warnings and better content extraction

### Production Security Testing
- **`test-production-restrictions.js`** - Verifies mock provider restrictions
  - Tests that MockProvider cannot be created through factory in production
  - Validates that mock is only available in explicit test mode
  - Confirms auto-detection excludes mock provider
  - Ensures graceful failure when no real providers available

- **`test-no-fallback.js`** - Tests behavior when LM Studio unavailable
  - Simulates LM Studio being down
  - Verifies system fails correctly without mock fallback in production mode
  - Confirms enforcement of real provider requirement

## Usage

Run any script from the project root directory:
```bash
node debugScripts/[script-name.js]
```

For batch configurations:
```bash
# Quick batch test
npm run cli batch -c debugScripts/temp-quick-batch/quick-config.json

# Sophisticated batch test  
npm run cli batch -c debugScripts/temp-sophisticated-batch/sophisticated-config.json
```

## Common Debugging Scenarios

### LM Studio Connection Issues
1. Run `debug-lmstudio-endpoint.js` to check server status
2. Verify LM Studio is running on http://localhost:1234
3. Check if models are loaded

### Model Response Issues
1. Use `debug-lmstudio-call.js` to test specific models
2. Check if content is in `content` vs `reasoning_content` field
3. Verify token limits and response format

### Provider Integration Issues
1. Run `test-optimized-provider.js` to test provider methods
2. Check error handling and response parsing
3. Validate different model types (chat vs thinking models)

## Notes

- All scripts require LM Studio to be running with models loaded
- Scripts use ES6 imports and require the project to be built (`npm run build`)
- Debug output includes detailed request/response information
- Scripts are safe to run and don't modify any data