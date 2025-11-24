import React, { useState, useCallback, useMemo } from 'react';
import { ClipboardIcon } from './icons';
import { INITIAL_NODES, QA_AGENT_INFO } from '../constants';
import { NODE_DETAILS } from '../nodeDetails';
import { GEMINI_AGENT_CONFIGS } from '../geminiConfigs';
import { 
    CRITIQUE_POINTS, 
    SUGGESTION_CATEGORIES, 
    INITIAL_FUTURE_PLAN,
    NDA_TEXT,
    NCA_TEXT,
    FULL_NPM_COMMAND_TEXT,
    MODEL_SETUP,
    N8N_MCP_INSTALL_COMMAND,
    N8N_MCP_CONFIG,
    N8N_MCP_SERVER_URL,
    N8N_MCP_ASSISTANTS,
    N8N_MCP_CLINE_CONFIG_INSTRUCTIONS,
    N8N_MCP_CLINE_CONFIG,
    REAL_EXECUTION_CONTENT
} from '../content';

interface TaskListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const generateMarkdown = (): string => {
    let md = '# LegalAI Workflow - Comprehensive Tasklist & Blueprint\n\n';
    md += `*Generated on: ${new Date().toUTCString()}*\n\n`;
    md += "This document serves as the single source of truth for the entire LegalAI workflow, intended for both human developers and AI agents (especially local models with limited context). It consolidates all system specifications into one coherent markdown file.\n\n";

    // --- Section 1: Core Workflow ---
    md += '## 1. Core Workflow Breakdown\n\n';
    md += "Detailed specification for each node in the processing pipeline.\n\n";
    INITIAL_NODES.forEach(node => {
        md += `### Node ${node.id}: ${node.label}\n\n`;
        md += `**Description:** ${node.description}\n\n`;
        const details = NODE_DETAILS[node.id];
        if (details) {
            md += `**Purpose:** ${details.purpose}\n\n`;
            md += `**Recommended Tools:**\n${details.tools.map(t => `- **${t.name} (${t.type}):** ${t.description}`).join('\n')}\n\n`;
            md += `**Metrics to Track:**\n${details.metrics.map(m => `- ${m}`).join('\n')}\n\n`;
            md += `**Potential Pitfalls:**\n${details.pitfalls.map(p => `- ${p}`).join('\n')}\n\n`;
        }
    });

    // --- Section 2: AI Agent Configurations ---
    md += '---\n\n## 2. Key AI Agent Configurations\n\n';
    md += `### QA-Agent (System-Wide)\n\n`;
    md += `**Title:** ${QA_AGENT_INFO.title}\n\n`;
    md += `**Description:** ${QA_AGENT_INFO.description}\n\n`;
    md += `**System Prompt:**\n\`\`\`\n${QA_AGENT_INFO.systemPrompt}\n\`\`\`\n\n`;

    GEMINI_AGENT_CONFIGS.forEach(agent => {
        md += `### ${agent.name} (Node ${agent.id})\n\n`;
        md += `**Description:** ${agent.description}\n\n`;
        md += `**System Prompt:**\n\`\`\`\n${agent.systemPrompt}\n\`\`\`\n\n`;
        if (agent.responseSchema) {
            md += `**Response Schema (JSON Output):**\n\`\`\`json\n${JSON.stringify(agent.responseSchema, null, 2)}\n\`\`\`\n\n`;
        }
    });

    // --- Section 3: Strategic Plan & Risks ---
    md += '---\n\n## 3. Strategic Plan & Critical Risks\n\n';
    md += '### Critical Pitfalls to Avoid\n\n';
    CRITIQUE_POINTS.forEach(point => {
        md += `- **${point.title}:** ${point.content}\n`;
    });
    md += '\n';

    md += '### Strategic Suggestions for Implementation\n\n';
    SUGGESTION_CATEGORIES.forEach(category => {
        md += `#### ${category.title}\n\n`;
        category.items.forEach(item => {
            md += `- **${item.title}:** ${item.description}\n`;
        });
        md += '\n';
    });

    // --- Section 4: Future Implementation Plan ---
    md += '---\n\n## 4. Future Implementation Plan\n\n';
    INITIAL_FUTURE_PLAN.forEach(category => {
        md += `### ${category.title}\n\n`;
        category.ideas.forEach(idea => {
            md += `- **${idea.title}:** ${idea.description}\n`;
        });
        md += '\n';
    });
    
    // --- Section 5: Legal Framework ---
    md += '---\n\n## 5. Legal & Contractual Framework\n\n';
    md += '### Non-Disclosure Agreement (NDA) Template\n\n';
    md += `\`\`\`text\n${NDA_TEXT}\n\`\`\`\n\n`;
    md += '### Non-Compete Agreement (NCA) Template\n\n';
    md += `\`\`\`text\n${NCA_TEXT}\n\`\`\`\n\n`;

    // --- Section 6: Local Development Setup ---
    md += '---\n\n## 6. Local Development Setup Guide\n\n';
    md += '### n8n Community Nodes\n\n';
    md += '```bash\n' + FULL_NPM_COMMAND_TEXT + '\n```\n\n';
    
    md += '### Local AI Models Installation\n\n';
    MODEL_SETUP.forEach(model => {
        md += `**${model.title} (${model.model})**\n`;
        md += `*${model.description}*\n`;
        md += '```bash\n' + model.command + '\n```\n\n';
    });

    md += '### n8n-mcp Workflow Builder\n\n';
    md += '**Installation:**\n```bash\n' + N8N_MCP_INSTALL_COMMAND + '\n```\n\n';
    md += '**Configuration:**\n```json\n' + N8N_MCP_CONFIG + '\n```\n\n';
    
    md += '### Connect your AI assistant to the MCP Server\n\n';
    md += `**MCP Server URL:** [${N8N_MCP_SERVER_URL}](${N8N_MCP_SERVER_URL})\n\n`;
    md += `**Supported Assistants:** ${N8N_MCP_ASSISTANTS.join(', ')}\n\n`;
    md += `**Cline Configuration:**\n${N8N_MCP_CLINE_CONFIG_INSTRUCTIONS}\n\n`;
    md += '```json\n' + N8N_MCP_CLINE_CONFIG + '\n```\n\n';

    md += '### Real Execution Commands\n\n';
    md += `**${REAL_EXECUTION_CONTENT.title}**\n\n`;
    md += `${REAL_EXECUTION_CONTENT.intro}\n\n`;
    
    REAL_EXECUTION_CONTENT.steps.forEach(step => {
        md += `**${step.title}**\n\n*${step.description}*\n`;
        md += '```bash\n' + step.command + '\n```\n\n';
    });

    md += `**${REAL_EXECUTION_CONTENT.statusChecks.title}**\n\n`;
    REAL_EXECUTION_CONTENT.statusChecks.checks.forEach(check => {
        md += `*${check.description}*\n`;
        md += '```bash\n' + check.command + '\n```\n\n';
    });
    
    md += `**${REAL_EXECUTION_CONTENT.callToAction.title}**\n\n`;
    md += '```\n' + REAL_EXECUTION_CONTENT.callToAction.description + '\n```\n\n';


    return md;
};

const TaskListModal: React.FC<TaskListModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  
  const markdownContent = useMemo(() => {
    if (isOpen) {
        return generateMarkdown();
    }
    return '';
  }, [isOpen]);

  const handleCopy = useCallback(() => {
    if (markdownContent) {
        navigator.clipboard.writeText(markdownContent).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    }
  }, [markdownContent]);

  if (!isOpen) {
    return null;
  }

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-start z-50 p-4 overflow-y-auto"
      onClick={handleBackdropClick}
    >
      <div className="bg-slate-800 rounded-lg shadow-2xl w-full max-w-5xl border border-slate-600 my-8 transform transition-all duration-300 scale-95 animate-fade-in flex flex-col">
        <div className="p-6 border-b border-slate-700 flex justify-between items-center sticky top-0 bg-slate-800 z-10">
          <h2 className="text-2xl font-bold text-indigo-400">Master Tasklist (Blueprint)</h2>
          <div className="flex items-center gap-4">
            <button 
                onClick={handleCopy} 
                className="px-3 py-2 text-sm font-semibold rounded-md bg-slate-600 hover:bg-slate-500 transition-colors flex items-center gap-2"
            >
                <span className="w-5 h-5"><ClipboardIcon /></span>
                {copied ? 'Kopierad!' : 'Kopiera Markdown'}
            </button>
            <button onClick={onClose} className="text-slate-400 hover:text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>
        
        <div className="p-2 max-h-[75vh] overflow-y-auto">
            <pre className="bg-slate-900 text-slate-300 p-4 rounded-md whitespace-pre-wrap font-mono text-sm">
                <code>{markdownContent}</code>
            </pre>
        </div>
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default TaskListModal;