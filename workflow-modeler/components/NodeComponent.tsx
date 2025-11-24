
import React from 'react';
import { WorkflowNode, NodeType } from '../types';
import { NODE_WIDTH, NODE_HEIGHT } from '../constants';
import { CogIcon, UserIcon, CheckCircleIcon, DocumentTextIcon, LockClosedIcon, CpuChipIcon, CubeTransparentIcon, PlayIcon, StopIcon, UsersIcon, BeakerIcon } from './icons';

interface NodeComponentProps {
  node: WorkflowNode;
  onClick: (nodeId: string) => void;
  onMouseDown: (event: React.MouseEvent, nodeId: string) => void;
}

const getNodeStyles = (type: NodeType): { base: string; icon: React.ReactNode } => {
  switch (type) {
    case NodeType.Start:
      return { base: 'bg-green-700 border-green-400', icon: <PlayIcon /> };
    case NodeType.Process:
      return { base: 'bg-sky-700 border-sky-400', icon: <CogIcon /> };
    case NodeType.Decision:
      return { base: 'bg-amber-600 border-amber-300 transform -skew-x-12', icon: <CheckCircleIcon /> };
    case NodeType.HumanLoop:
      return { base: 'bg-teal-600 border-teal-300', icon: <UserIcon /> };
    case NodeType.Output:
      return { base: 'bg-indigo-700 border-indigo-400', icon: <DocumentTextIcon /> };
    case NodeType.Architect:
      return { base: 'bg-fuchsia-800 border-fuchsia-500', icon: <CpuChipIcon /> };
    case NodeType.Lock:
      return { base: 'bg-rose-800 border-rose-500', icon: <LockClosedIcon /> };
    case NodeType.Deploy:
      return { base: 'bg-blue-800 border-blue-500', icon: <CubeTransparentIcon /> };
    case NodeType.End:
      return { base: 'bg-emerald-800 border-emerald-500', icon: <StopIcon /> };
    case NodeType.Diarization:
      return { base: 'bg-purple-700 border-purple-400', icon: <UsersIcon /> };
    case NodeType.Analysis:
      return { base: 'bg-orange-700 border-orange-400', icon: <BeakerIcon /> };
    case NodeType.MCP:
      return { base: 'bg-violet-700 border-violet-400', icon: <CpuChipIcon /> };
    default:
      return { base: 'bg-slate-700 border-slate-500', icon: null };
  }
};

const NodeComponent: React.FC<NodeComponentProps> = ({ node, onClick, onMouseDown }) => {
  const { base, icon } = getNodeStyles(node.type);
  const isDecision = node.type === NodeType.Decision;

  return (
    <div
      className="absolute flex items-center justify-center p-2 rounded-lg shadow-xl cursor-pointer transition-all duration-300 hover:shadow-cyan-400/30 hover:scale-105"
      style={{
        left: node.position.x,
        top: node.position.y,
        width: NODE_WIDTH,
        height: NODE_HEIGHT,
        zIndex: 1,
      }}
      onClick={() => onClick(node.id)}
      onMouseDown={(e) => onMouseDown(e, node.id)}
    >
      <div className={`absolute inset-0 rounded-lg border-2 ${base}`}></div>
      <div className={`relative z-10 flex items-center gap-2 text-center text-white font-semibold text-lg ${isDecision ? 'transform skew-x-12' : ''}`}>
        {icon && <div className="flex-shrink-0 w-6 h-6">{icon}</div>}
        <span className="flex-grow">{node.label}</span>
      </div>
    </div>
  );
};

export default React.memo(NodeComponent);