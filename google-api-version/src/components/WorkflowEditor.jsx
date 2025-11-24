import React, { useState, useCallback, useRef } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';
import { LegalNode } from './LegalNode';
import { NODES } from '../modules/definitions';

const nodeTypes = {
  legalNode: LegalNode,
};

// Initial Flow Layout (simplified for demo)
const initialNodes = [
  { id: 'NodeA', type: 'legalNode', position: { x: 250, y: 0 }, data: NODES.NodeA },
  { id: 'NodeA1', type: 'legalNode', position: { x: 250, y: 100 }, data: NODES.NodeA1 },
  { id: 'NodeA2', type: 'legalNode', position: { x: 250, y: 200 }, data: NODES.NodeA2 },
  { id: 'NodeAS', type: 'legalNode', position: { x: 50, y: 200 }, data: NODES.NodeAS },
  { id: 'NodeB', type: 'legalNode', position: { x: 250, y: 300 }, data: NODES.NodeB },
  { id: 'NodeC', type: 'legalNode', position: { x: 250, y: 400 }, data: NODES.NodeC },
  { id: 'NodeD', type: 'legalNode', position: { x: 250, y: 500 }, data: NODES.NodeD },
  { id: 'NodeD2', type: 'legalNode', position: { x: 50, y: 500 }, data: NODES.NodeD2 },
  { id: 'NodeD3', type: 'legalNode', position: { x: 450, y: 500 }, data: NODES.NodeD3 },
  { id: 'NodeH', type: 'legalNode', position: { x: 250, y: 600 }, data: NODES.NodeH },
  { id: 'NodeE', type: 'legalNode', position: { x: 250, y: 700 }, data: NODES.NodeE },
  { id: 'NodeNER', type: 'legalNode', position: { x: 50, y: 800 }, data: NODES.NodeNER },
  { id: 'NodeD1', type: 'legalNode', position: { x: 250, y: 800 }, data: NODES.NodeD1 },
  { id: 'NodeCD1', type: 'legalNode', position: { x: 450, y: 800 }, data: NODES.NodeCD1 },
  { id: 'NodeF', type: 'legalNode', position: { x: 250, y: 900 }, data: NODES.NodeF },
  { id: 'NodeJ', type: 'legalNode', position: { x: 250, y: 1000 }, data: NODES.NodeJ },
  { id: 'NodeQ', type: 'legalNode', position: { x: 250, y: 1100 }, data: NODES.NodeQ },
];

const initialEdges = [
  { id: 'eA-A1', source: 'NodeA', target: 'NodeA1', animated: true },
  { id: 'eA1-A2', source: 'NodeA1', target: 'NodeA2', animated: true },
  { id: 'eA2-B', source: 'NodeA2', target: 'NodeB', animated: true },
  { id: 'eB-C', source: 'NodeB', target: 'NodeC', animated: true },
  { id: 'eC-D', source: 'NodeC', target: 'NodeD', animated: true },
  { id: 'eC-D2', source: 'NodeC', target: 'NodeD2', animated: true },
  { id: 'eC-D3', source: 'NodeC', target: 'NodeD3', animated: true },
  { id: 'eD-H', source: 'NodeD', target: 'NodeH', animated: true },
  { id: 'eD2-H', source: 'NodeD2', target: 'NodeH', animated: true },
  { id: 'eD3-H', source: 'NodeD3', target: 'NodeH', animated: true },
  { id: 'eH-E', source: 'NodeH', target: 'NodeE', animated: true },
  { id: 'eE-D1', source: 'NodeE', target: 'NodeD1', animated: true },
  { id: 'eD1-F', source: 'NodeD1', target: 'NodeF', animated: true },
  { id: 'eF-J', source: 'NodeF', target: 'NodeJ', animated: true },
  { id: 'eJ-Q', source: 'NodeJ', target: 'NodeQ', animated: true },
];

export const WorkflowEditor = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [logs, setLogs] = useState([]);
  const [isRunning, setIsRunning] = useState(false);

  const log = (msg) => setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev]);

  const runWorkflow = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setLogs([]);
    
    // Reset statuses
    setNodes(nds => nds.map(n => ({ ...n, data: { ...n.data, status: 'idle' } })));

    // Sequential Execution Simulation (Simplified for demo)
    // Real implementation would be a graph traversal
    const executionOrder = ['NodeA', 'NodeA1', 'NodeA2', 'NodeB', 'NodeC', 'NodeD', 'NodeH', 'NodeE', 'NodeD1', 'NodeF', 'NodeJ', 'NodeQ'];

    for (const nodeId of executionOrder) {
      log(`Starting ${nodeId}...`);
      
      // Set Active
      setNodes(nds => nds.map(n => n.id === nodeId ? { ...n, data: { ...n.data, status: 'running' } } : n));
      
      const nodeDef = NODES[nodeId];
      if (nodeDef && nodeDef.execute) {
        try {
          const result = await nodeDef.execute({});
          log(`Finished ${nodeId}: ${JSON.stringify(result).substring(0, 50)}...`);
          setNodes(nds => nds.map(n => n.id === nodeId ? { ...n, data: { ...n.data, status: 'completed' } } : n));
        } catch (e) {
          log(`Error in ${nodeId}: ${e.message}`);
          setNodes(nds => nds.map(n => n.id === nodeId ? { ...n, data: { ...n.data, status: 'error' } } : n));
          break;
        }
      }
      
      // Small pause for visual effect
      await new Promise(r => setTimeout(r, 500));
    }

    setIsRunning(false);
    log("Workflow Complete");
  };

  return (
    <div className="h-screen flex flex-col">
      <div className="bg-white border-b p-4 flex justify-between items-center z-10 text-gray-900">
        <h1 className="text-xl font-bold">LegalAI Workflow Architect</h1>
        <button 
          onClick={runWorkflow}
          disabled={isRunning}
          className={`px-4 py-2 rounded font-bold text-white ${isRunning ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'}`}
        >
          {isRunning ? 'Running...' : 'Run Workflow Demo'}
        </button>
      </div>
      
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 h-full relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            fitView
          >
            <Background color="#aaa" gap={16} />
            <Controls />
            <MiniMap />
          </ReactFlow>
        </div>
        
        <div className="w-80 bg-gray-50 border-l overflow-y-auto p-4 font-mono text-xs text-gray-800">
          <h2 className="font-bold mb-2 text-gray-700">Execution Logs</h2>
          {logs.length === 0 && <p className="text-gray-400 italic">Ready to start...</p>}
          {logs.map((l, i) => (
            <div key={i} className="mb-1 p-2 bg-white border rounded shadow-sm">
              {l}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
