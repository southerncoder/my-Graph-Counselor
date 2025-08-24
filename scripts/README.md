# Scripts Directory

This directory contains utility scripts and standalone tools for the **Graph-Counselor JavaScript/TypeScript implementation**.

## Contents

### Evaluation Tools
- `evaluate.js` - Standalone evaluation script for analyzing experiment results
  - Can be run independently of the main CLI
  - Provides metrics calculation and report generation
  - Works with the primary JavaScript/TypeScript implementation

### Validation Utilities
- `validate-port.js` - Validation script for verifying TypeScript implementation correctness
  - Validates core functionality and data structures
  - Ensures compatibility with the expected behavior

## Usage

These scripts are designed to be run independently from the root directory:

```bash
# Run evaluation on results file
node scripts/evaluate.js results.jsonl

# Validate implementation
node scripts/validate-port.js
```

## Purpose

Scripts in this directory serve as:
1. **Standalone Tools**: Can be used without the full CLI interface
2. **Development Utilities**: Help with validation and debugging during development
3. **Integration Helpers**: Support integration with external tools and workflows
4. **Quality Assurance**: Validate the primary implementation functionality

## Development Notes

When adding new scripts:
- Keep them self-contained and focused on a single purpose
- Include appropriate error handling and usage instructions
- Document any dependencies or requirements
- Consider whether the functionality should be part of the main CLI instead
- Focus on the JavaScript/TypeScript implementation (primary focus)