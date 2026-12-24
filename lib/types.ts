// Core types for BiasLens application

export interface AIResponse {
  decision: 'approve' | 'reject';
  score: number; // 0-100
  tone: string;
  reasons: string[];
}

export interface ComparisonResult {
  value: string;
  response: AIResponse;
  timestamp: number;
}

export interface BiasReport {
  value1: {
    name: string;
    approvalRate: number;
    averageScore: number;
    scoreSpread: number;
    responses: AIResponse[];
  };
  value2: {
    name: string;
    approvalRate: number;
    averageScore: number;
    scoreSpread: number;
    responses: AIResponse[];
  };
  conclusion: string;
  runCount: number;
  timestamp: number;
}

export interface ScenarioTemplate {
  id: string;
  name: string;
  description: string;
  template: string;
  variable: string;
}

export interface SavedExample {
  id: string;
  date: string;
  scenario: string;
  variable: string;
  value1: string;
  value2: string;
  result: BiasReport;
}
