// FIX: Changed runtime import to type-only import for React types to prevent potential bundling issues.
import type { ReactNode } from 'react';

export enum NodeType {
  Start = 'Start',
  Process = 'Process',
  Decision = 'Decision',
  HumanLoop = 'HumanLoop',
  Output = 'Output',
  Architect = 'Architect',
  Lock = 'Lock',
  Deploy = 'Deploy',
  End = 'End',
  Diarization = 'Diarization',
  Analysis = 'Analysis',
  MCP = 'MCP',
}

export interface WorkflowNode {
  id: string;
  label: string;
  description: string;
  type: NodeType;
  position: { x: number; y: number };
  modelConfig?: {
    provider: 'google' | 'local';
    modelName: string;
    endpoint?: string;
  };
}

export interface WorkflowEdge {
  source: string;
  target: string;
  label?: string;
  type?: 'success' | 'fail';
}

export interface QAInfo {
  title: string;
  description: string;
  systemPrompt: string;
}

export interface CritiquePoint {
  title: string;
  content: ReactNode;
  icon: ReactNode;
}

export interface SuggestionItem {
  title: string;
  description: string;
  link?: string;
}

export interface SuggestionCategory {
  title: string;
  icon: ReactNode;
  items: SuggestionItem[];
}

// New Detailed Types for Implementation Guide in Modal
export interface ToolRecommendation {
  name: string;
  description: string;
  link?: string;
  type: 'n8n Node' | 'Library' | 'API' | 'Framework' | 'CLI Tool' | 'Concept';
}

export interface NodeDetail {
  purpose: string;
  implementation: ReactNode;
  tools: ToolRecommendation[];
  metrics: string[];
  pitfalls: string[];
}

export interface NodeDetailsMap {
  [key: string]: NodeDetail;
}

// From @google/genai - needed for responseSchema definition
export enum Type {
  /**
   * Not specified, should not be used.
   */
  TYPE_UNSPECIFIED = 'TYPE_UNSPECIFIED',
  /**
   * OpenAPI string type
   */
  STRING = 'STRING',
  /**
   * OpenAPI number type
   */
  NUMBER = 'NUMBER',
  /**
   * OpenAPI integer type
   */
  INTEGER = 'INTEGER',
  /**
   * OpenAPI boolean type
   */
  BOOLEAN = 'BOOLEAN',
  /**
   * OpenAPI array type
   */
  ARRAY = 'ARRAY',
  /**
   * OpenAPI object type
   */
  OBJECT = 'OBJECT',
  /**
   * Null type
   */
  NULL = 'NULL',
}

// Types for the new Future Plan Modal
export interface FutureIdea {
  id: number;
  title: string;
  description: string;
  status: 'Idé' | 'Planerad' | 'Pågående';
}

export interface FutureCategory {
  title: string;
  icon: ReactNode;
  ideas: FutureIdea[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

// Types for Gemini Architect Modal
export interface GeminiAgentConfig {
  id: string; // e.g., 'L' or 'J'
  name: string;
  description: string;
  systemPrompt: string;
  responseSchema?: object;
  tools?: string[];
}