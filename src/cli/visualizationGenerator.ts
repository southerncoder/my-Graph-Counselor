/**
 * Visualization utilities for experiment results
 * Generates charts, graphs, and visual reports from experiment data
 */

import * as fs from 'fs';
import * as path from 'path';

export interface ExperimentResult {
  experimentId: string;
  dataset: string;
  model: string;
  provider: string;
  reflectionStrategy: string;
  compoundStrategy: string;
  accuracy: number;
  duration: number;
  stepCount?: number;
  questionCount?: number;
}

export interface VisualizationConfig {
  outputDir: string;
  format: 'html' | 'markdown' | 'json';
  includeCharts: boolean;
  includeStatistics: boolean;
  includeComparisons: boolean;
}

export class VisualizationGenerator {
  private config: VisualizationConfig;

  constructor(config: VisualizationConfig) {
    this.config = config;
  }

  /**
   * Generate comprehensive visualization report from batch results
   */
  async generateReport(resultsFile: string): Promise<string> {
    console.log('📊 Generating visualization report...');
    
    // Load results
    const results = this.loadResults(resultsFile);
    console.log(`📁 Loaded ${results.length} experiment results`);
    
    // Create output directory
    if (!fs.existsSync(this.config.outputDir)) {
      fs.mkdirSync(this.config.outputDir, { recursive: true });
    }
    
    // Generate report content
    const reportContent = await this.generateReportContent(results);
    
    // Save report
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `visualization-report-${timestamp}.${this.config.format}`;
    const filepath = path.join(this.config.outputDir, filename);
    
    fs.writeFileSync(filepath, reportContent);
    console.log(`📄 Report saved: ${filepath}`);
    
    return filepath;
  }

  /**
   * Load experiment results from file
   */
  private loadResults(resultsFile: string): ExperimentResult[] {
    if (!fs.existsSync(resultsFile)) {
      throw new Error(`Results file not found: ${resultsFile}`);
    }
    
    const content = fs.readFileSync(resultsFile, 'utf-8');
    
    if (resultsFile.endsWith('.json')) {
      // Batch results format
      const batchData = JSON.parse(content);
      if (batchData.results) {
        return batchData.results.map((result: any) => ({
          experimentId: result.experimentId,
          dataset: result.config.dataset,
          model: result.config.modelName,
          provider: result.config.modelProvider,
          reflectionStrategy: result.config.reflexionStrategy,
          compoundStrategy: result.config.compoundStrategy,
          accuracy: result.accuracy || 0,
          duration: result.duration,
          stepCount: result.config.maxSteps,
          questionCount: 0 // Will be updated if available
        }));
      }
    } else if (resultsFile.endsWith('.csv')) {
      // CSV format
      const lines = content.split('\\n').filter(line => line.trim());
      const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
      
      return lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.replace(/"/g, '').trim());
        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = values[index];
        });
        
        return {
          experimentId: row.experiment_id || '',
          dataset: row.dataset || '',
          model: row.model || '',
          provider: row.provider || '',
          reflectionStrategy: row.reflection_strategy || '',
          compoundStrategy: row.compound_strategy || '',
          accuracy: parseFloat(row.accuracy) || 0,
          duration: parseInt(row.duration_ms) || 0,
          stepCount: parseInt(row.max_steps) || 0,
          questionCount: 0
        };
      });
    }
    
    throw new Error('Unsupported file format. Use .json or .csv files.');
  }

  /**
   * Generate report content
   */
  private async generateReportContent(results: ExperimentResult[]): Promise<string> {
    if (this.config.format === 'html') {
      return this.generateHTMLReport(results);
    } else if (this.config.format === 'markdown') {
      return this.generateMarkdownReport(results);
    } else {
      return this.generateJSONReport(results);
    }
  }

  /**
   * Generate HTML report with charts
   */
  private generateHTMLReport(results: ExperimentResult[]): string {
    const stats = this.calculateStatistics(results);
    const comparisons = this.generateComparisons(results);
    
    const html = `
<!DOCTYPE html>
<html>
<head>
    <title>Graph-Counselor Experiment Report</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { background: #f5f5f5; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .section { margin: 20px 0; }
        .chart-container { width: 100%; height: 400px; margin: 20px 0; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; }
        .stat-card { background: #f9f9f9; padding: 15px; border-radius: 8px; text-align: center; }
        .comparison-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .comparison-table th, .comparison-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        .comparison-table th { background-color: #f5f5f5; }
        .best { color: #28a745; font-weight: bold; }
        .worst { color: #dc3545; font-weight: bold; }
    </style>
</head>
<body>
    <div class="header">
        <h1>📊 Graph-Counselor Experiment Report</h1>
        <p>Generated: ${new Date().toISOString()}</p>
        <p>Total Experiments: ${results.length}</p>
    </div>

    ${this.config.includeStatistics ? `
    <div class="section">
        <h2>📈 Overall Statistics</h2>
        <div class="stats-grid">
            <div class="stat-card">
                <h3>Average Accuracy</h3>
                <h2>${(stats.averageAccuracy * 100).toFixed(2)}%</h2>
            </div>
            <div class="stat-card">
                <h3>Best Performance</h3>
                <h2 class="best">${(stats.bestAccuracy * 100).toFixed(2)}%</h2>
            </div>
            <div class="stat-card">
                <h3>Worst Performance</h3>
                <h2 class="worst">${(stats.worstAccuracy * 100).toFixed(2)}%</h2>
            </div>
            <div class="stat-card">
                <h3>Standard Deviation</h3>
                <h2>${(stats.standardDeviation * 100).toFixed(2)}%</h2>
            </div>
        </div>
    </div>
    ` : ''}

    ${this.config.includeCharts ? `
    <div class="section">
        <h2>📊 Performance Charts</h2>
        
        <h3>Accuracy by Dataset</h3>
        <div class="chart-container">
            <canvas id="datasetChart"></canvas>
        </div>
        
        <h3>Accuracy by Strategy</h3>
        <div class="chart-container">
            <canvas id="strategyChart"></canvas>
        </div>
    </div>
    ` : ''}

    ${this.config.includeComparisons ? `
    <div class="section">
        <h2>📋 Detailed Comparisons</h2>
        <table class="comparison-table">
            <thead>
                <tr>
                    <th>Experiment</th>
                    <th>Dataset</th>
                    <th>Model</th>
                    <th>Reflection</th>
                    <th>Compound</th>
                    <th>Accuracy</th>
                    <th>Duration</th>
                </tr>
            </thead>
            <tbody>
                ${results.map(r => `
                    <tr>
                        <td>${r.experimentId}</td>
                        <td>${r.dataset}</td>
                        <td>${r.model}</td>
                        <td>${r.reflectionStrategy}</td>
                        <td>${r.compoundStrategy}</td>
                        <td class="${r.accuracy === stats.bestAccuracy ? 'best' : r.accuracy === stats.worstAccuracy ? 'worst' : ''}">${(r.accuracy * 100).toFixed(2)}%</td>
                        <td>${Math.round(r.duration / 1000)}s</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    </div>
    ` : ''}

    ${this.config.includeCharts ? `
    <script>
        // Dataset accuracy chart
        const datasetData = ${JSON.stringify(this.getDatasetChartData(results))};
        new Chart(document.getElementById('datasetChart'), {
            type: 'bar',
            data: datasetData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 1,
                        ticks: {
                            callback: function(value) {
                                return (value * 100).toFixed(0) + '%';
                            }
                        }
                    }
                }
            }
        });

        // Strategy accuracy chart
        const strategyData = ${JSON.stringify(this.getStrategyChartData(results))};
        new Chart(document.getElementById('strategyChart'), {
            type: 'bar',
            data: strategyData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 1,
                        ticks: {
                            callback: function(value) {
                                return (value * 100).toFixed(0) + '%';
                            }
                        }
                    }
                }
            }
        });
    </script>
    ` : ''}
</body>
</html>`;
    
    return html;
  }

  /**
   * Generate Markdown report
   */
  private generateMarkdownReport(results: ExperimentResult[]): string {
    const stats = this.calculateStatistics(results);
    
    const md = [
      '# 📊 Graph-Counselor Experiment Report',
      '',
      `**Generated:** ${new Date().toISOString()}`,
      `**Total Experiments:** ${results.length}`,
      ''
    ];

    if (this.config.includeStatistics) {
      md.push(
        '## 📈 Overall Statistics',
        '',
        `- **Average Accuracy:** ${(stats.averageAccuracy * 100).toFixed(2)}%`,
        `- **Best Performance:** ${(stats.bestAccuracy * 100).toFixed(2)}%`,
        `- **Worst Performance:** ${(stats.worstAccuracy * 100).toFixed(2)}%`,
        `- **Standard Deviation:** ${(stats.standardDeviation * 100).toFixed(2)}%`,
        ''
      );
    }

    if (this.config.includeComparisons) {
      md.push(
        '## 📋 Results by Dataset',
        ''
      );

      const byDataset = this.groupBy(results, 'dataset');
      for (const [dataset, datasetResults] of Object.entries(byDataset)) {
        const avgAcc = datasetResults.reduce((sum, r) => sum + r.accuracy, 0) / datasetResults.length;
        md.push(`### ${dataset} (${(avgAcc * 100).toFixed(2)}% avg)`);
        md.push('');
        md.push('| Experiment | Model | Reflection | Compound | Accuracy | Duration |');
        md.push('|------------|-------|------------|----------|----------|----------|');
        
        datasetResults.forEach(r => {
          md.push(`| ${r.experimentId} | ${r.model} | ${r.reflectionStrategy} | ${r.compoundStrategy} | ${(r.accuracy * 100).toFixed(2)}% | ${Math.round(r.duration / 1000)}s |`);
        });
        md.push('');
      }

      md.push(
        '## 📊 Strategy Comparison',
        ''
      );

      const byStrategy = this.groupBy(results, 'reflectionStrategy');
      for (const [strategy, strategyResults] of Object.entries(byStrategy)) {
        const avgAcc = strategyResults.reduce((sum, r) => sum + r.accuracy, 0) / strategyResults.length;
        md.push(`- **${strategy}:** ${(avgAcc * 100).toFixed(2)}% avg (${strategyResults.length} experiments)`);
      }
      md.push('');
    }

    return md.join('\\n');
  }

  /**
   * Generate JSON report
   */
  private generateJSONReport(results: ExperimentResult[]): string {
    const report = {
      metadata: {
        generated: new Date().toISOString(),
        totalExperiments: results.length,
        config: this.config
      },
      statistics: this.config.includeStatistics ? this.calculateStatistics(results) : null,
      comparisons: this.config.includeComparisons ? this.generateComparisons(results) : null,
      results: results
    };

    return JSON.stringify(report, null, 2);
  }

  /**
   * Calculate overall statistics
   */
  private calculateStatistics(results: ExperimentResult[]) {
    const accuracies = results.map(r => r.accuracy);
    const sum = accuracies.reduce((a, b) => a + b, 0);
    const mean = sum / accuracies.length;
    const variance = accuracies.reduce((sum, acc) => sum + Math.pow(acc - mean, 2), 0) / accuracies.length;
    
    return {
      averageAccuracy: mean,
      bestAccuracy: Math.max(...accuracies),
      worstAccuracy: Math.min(...accuracies),
      standardDeviation: Math.sqrt(variance),
      totalExperiments: results.length
    };
  }

  /**
   * Generate comparisons
   */
  private generateComparisons(results: ExperimentResult[]) {
    return {
      byDataset: this.groupBy(results, 'dataset'),
      byModel: this.groupBy(results, 'model'),
      byProvider: this.groupBy(results, 'provider'),
      byReflectionStrategy: this.groupBy(results, 'reflectionStrategy'),
      byCompoundStrategy: this.groupBy(results, 'compoundStrategy')
    };
  }

  /**
   * Group results by a field
   */
  private groupBy(results: ExperimentResult[], field: keyof ExperimentResult): Record<string, ExperimentResult[]> {
    return results.reduce((groups, result) => {
      const key = String(result[field]);
      if (!groups[key]) groups[key] = [];
      groups[key].push(result);
      return groups;
    }, {} as Record<string, ExperimentResult[]>);
  }

  /**
   * Get chart data for datasets
   */
  private getDatasetChartData(results: ExperimentResult[]) {
    const byDataset = this.groupBy(results, 'dataset');
    const labels = Object.keys(byDataset);
    const data = labels.map(dataset => {
      const datasetResults = byDataset[dataset];
      return datasetResults.reduce((sum, r) => sum + r.accuracy, 0) / datasetResults.length;
    });

    return {
      labels,
      datasets: [{
        label: 'Average Accuracy',
        data,
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1
      }]
    };
  }

  /**
   * Get chart data for strategies
   */
  private getStrategyChartData(results: ExperimentResult[]) {
    const byStrategy = this.groupBy(results, 'reflectionStrategy');
    const labels = Object.keys(byStrategy);
    const data = labels.map(strategy => {
      const strategyResults = byStrategy[strategy];
      return strategyResults.reduce((sum, r) => sum + r.accuracy, 0) / strategyResults.length;
    });

    return {
      labels,
      datasets: [{
        label: 'Average Accuracy',
        data,
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 1
      }]
    };
  }

  /**
   * Create default configuration
   */
  static getDefaultConfig(): VisualizationConfig {
    return {
      outputDir: './visualization-reports',
      format: 'html',
      includeCharts: true,
      includeStatistics: true,
      includeComparisons: true
    };
  }
}