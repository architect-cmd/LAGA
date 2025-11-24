import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import clsx from 'clsx';
import { Bot, CheckCircle, AlertCircle, FileAudio, Gavel, Code, Search } from 'lucide-react';

const NodeIcon = ({ id }) => {
  if (id.includes('A')) return <FileAudio className="w-4 h-4" />;
  if (id.includes('J') || id.includes('F')) return <Gavel className="w-4 h-4" />;
  if (id.includes('Q')) return <Code className="w-4 h-4" />;
  if (id.includes('G')) return <Search className="w-4 h-4" />;
  return <Bot className="w-4 h-4" />;
};

export const LegalNode = memo(({ data, id }) => {
  const isRunning = data.status === 'running';
  const isCompleted = data.status === 'completed';
  const isError = data.status === 'error';

  return (
    <div className={clsx(
      "px-4 py-3 shadow-md rounded-md bg-card border-2 w-64 transition-all duration-300",
      isRunning ? "border-blue-500 shadow-blue-500/50 scale-105" : "border-gray-200 dark:border-gray-700",
      isCompleted ? "border-green-500" : "",
      isError ? "border-red-500" : ""
    )}>
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-gray-400" />
      
      <div className="flex items-center">
        <div className={clsx(
          "rounded-full p-2 mr-3",
          isRunning ? "bg-blue-100 text-blue-600 animate-pulse" : "bg-gray-100 text-gray-600",
          isCompleted ? "bg-green-100 text-green-600" : ""
        )}>
          <NodeIcon id={id} />
        </div>
        <div>
          <div className="text-sm font-bold text-gray-900 dark:text-gray-100">{data.label}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">{data.model || 'System Node'}</div>
        </div>
      </div>

      {data.status && (
        <div className="mt-2 text-xs flex items-center justify-end font-medium">
          {isRunning && <span className="text-blue-600">Processing...</span>}
          {isCompleted && <span className="text-green-600 flex items-center">Done <CheckCircle className="w-3 h-3 ml-1" /></span>}
          {isError && <span className="text-red-600 flex items-center">Error <AlertCircle className="w-3 h-3 ml-1" /></span>}
        </div>
      )}

      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-gray-400" />
    </div>
  );
});
