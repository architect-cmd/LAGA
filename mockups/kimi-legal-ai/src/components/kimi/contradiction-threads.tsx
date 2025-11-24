'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Contradiction } from '@/types/legal';
import { AlertTriangle, Clock, TrendingUp } from 'lucide-react';

interface ContradictionThreadsProps {
  contradictions: Contradiction[];
  onContradictionClick?: (contradiction: Contradiction) => void;
}

interface NodePosition {
  x: number;
  y: number;
}

export function ContradictionThreads({
  contradictions,
  onContradictionClick
}: ContradictionThreadsProps) {
  const [selectedNode, setSelectedNode] = useState<number | null>(null);
  const [nodePositions, setNodePositions] = useState<NodePosition[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Calculate node positions on mount and resize
  useEffect(() => {
    const calculatePositions = () => {
      if (!containerRef.current || contradictions.length === 0) return;

      const container = containerRef.current;
      const containerWidth = container.offsetWidth;
      const containerHeight = container.offsetHeight;
      const padding = 100;

      const positions: NodePosition[] = [];

      if (contradictions.length === 1) {
        positions.push({
          x: containerWidth / 2,
          y: containerHeight / 2,
        });
      } else {
        // Arrange nodes in a circular pattern
        const radius = Math.min(containerWidth, containerHeight) / 2 - padding;
        const centerX = containerWidth / 2;
        const centerY = containerHeight / 2;

        contradictions.forEach((_, index) => {
          const angle = (index * 2 * Math.PI) / contradictions.length - Math.PI / 2;
          positions.push({
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle),
          });
        });
      }

      setNodePositions(positions);
    };

    calculatePositions();
    window.addEventListener('resize', calculatePositions);
    return () => window.removeEventListener('resize', calculatePositions);
  }, [contradictions.length]);

  const getSeverityColor = (severity: 'low' | 'medium' | 'high') => {
    switch (severity) {
      case 'high':
        return { bg: 'bg-red-500/20', border: 'border-red-500/50', text: 'text-red-300', glow: 'shadow-red-500/50' };
      case 'medium':
        return { bg: 'bg-yellow-500/20', border: 'border-yellow-500/50', text: 'text-yellow-300', glow: 'shadow-yellow-500/50' };
      case 'low':
        return { bg: 'bg-green-500/20', border: 'border-green-500/50', text: 'text-green-300', glow: 'shadow-green-500/50' };
    }
  };

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  // Find connections between contradictions based on temporal proximity
  const findConnections = () => {
    const connections: Array<{ from: number; to: number; strength: number }> = [];

    contradictions.forEach((c1, i) => {
      contradictions.forEach((c2, j) => {
        if (i >= j) return;

        // Connect if timestamps are within 60 seconds of each other
        const timeDiff = Math.abs(c1.timestamp1 - c2.timestamp1) +
                        Math.abs(c1.timestamp2 - c2.timestamp2);
        if (timeDiff < 120) {
          const strength = 1 - (timeDiff / 120);
          connections.push({ from: i, to: j, strength });
        }
      });
    });

    return connections;
  };

  const connections = findConnections();

  if (contradictions.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-slate-800/30 rounded-xl border border-slate-700">
        <p className="text-slate-400">Inga motsägelser identifierade</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Graph View */}
      <div
        ref={containerRef}
        className="relative bg-slate-900/50 rounded-xl border border-slate-700 overflow-hidden"
        style={{ minHeight: '500px', height: '600px' }}
      >
        {/* SVG for connection lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <linearGradient id="line-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(59, 130, 246, 0.5)" />
              <stop offset="100%" stopColor="rgba(147, 51, 234, 0.5)" />
            </linearGradient>
          </defs>
          {nodePositions.length > 0 && connections.map((conn, idx) => {
            const from = nodePositions[conn.from];
            const to = nodePositions[conn.to];
            if (!from || !to) return null;

            return (
              <motion.line
                key={idx}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="url(#line-gradient)"
                strokeWidth={Math.max(1, conn.strength * 3)}
                strokeOpacity={conn.strength * 0.6}
                strokeDasharray="5,5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, delay: idx * 0.1 }}
              />
            );
          })}
        </svg>

        {/* Contradiction Nodes */}
        <AnimatePresence>
          {contradictions.map((contradiction, index) => {
            const position = nodePositions[index];
            if (!position) return null;

            const colors = getSeverityColor(contradiction.severity);
            const isSelected = selectedNode === index;

            return (
              <motion.div
                key={index}
                className={`absolute cursor-pointer transition-all duration-300`}
                style={{
                  left: position.x,
                  top: position.y,
                  transform: 'translate(-50%, -50%)',
                }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: 1,
                  scale: isSelected ? 1.1 : 1,
                }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                whileHover={{ scale: 1.15 }}
                onClick={() => {
                  setSelectedNode(isSelected ? null : index);
                  onContradictionClick?.(contradiction);
                }}
              >
                <div
                  className={`
                    ${colors.bg} ${colors.border} border-2 rounded-xl p-4
                    backdrop-blur-sm shadow-xl
                    ${isSelected ? `${colors.glow} shadow-2xl` : ''}
                    max-w-xs w-64
                  `}
                >
                  {/* Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className={`w-4 h-4 ${colors.text}`} />
                      <span className={`text-xs font-semibold uppercase ${colors.text}`}>
                        {contradiction.severity}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1 text-xs text-slate-400">
                      <TrendingUp className="w-3 h-3" />
                      <span>{Math.round(contradiction.confidence * 100)}%</span>
                    </div>
                  </div>

                  {/* Timestamps */}
                  <div className="flex items-center space-x-2 mb-2 text-xs text-slate-400">
                    <Clock className="w-3 h-3" />
                    <span>{formatTime(contradiction.timestamp1)}</span>
                    <span>↔</span>
                    <span>{formatTime(contradiction.timestamp2)}</span>
                  </div>

                  {/* Preview text */}
                  <div className="space-y-2">
                    <p className="text-xs text-slate-300 line-clamp-2">
                      "{contradiction.statement1}"
                    </p>
                    {isSelected && (
                      <motion.p
                        className="text-xs text-slate-300 line-clamp-2"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                      >
                        "{contradiction.statement2}"
                      </motion.p>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* List View for Details */}
      <AnimatePresence>
        {selectedNode !== null && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="bg-slate-800/50 border border-slate-700 rounded-xl p-6"
          >
            <h4 className="text-lg font-semibold mb-4 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2 text-yellow-400" />
              Detaljer om motsägelse
            </h4>

            {(() => {
              const contradiction = contradictions[selectedNode];
              const colors = getSeverityColor(contradiction.severity);

              return (
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors.bg} ${colors.text} border ${colors.border}`}>
                      Allvarlighetsgrad: {contradiction.severity}
                    </span>
                    <span className="text-sm text-slate-400">
                      Konfidensgrad: {Math.round(contradiction.confidence * 100)}%
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-600">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-slate-400">Påstående 1</p>
                        <div className="flex items-center space-x-1 text-xs text-slate-500">
                          <Clock className="w-3 h-3" />
                          <span>{formatTime(contradiction.timestamp1)}</span>
                        </div>
                      </div>
                      <p className="text-sm text-slate-200">{contradiction.statement1}</p>
                    </div>

                    <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-600">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-slate-400">Påstående 2</p>
                        <div className="flex items-center space-x-1 text-xs text-slate-500">
                          <Clock className="w-3 h-3" />
                          <span>{formatTime(contradiction.timestamp2)}</span>
                        </div>
                      </div>
                      <p className="text-sm text-slate-200">{contradiction.statement2}</p>
                    </div>
                  </div>

                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                    <p className="text-sm text-blue-300">
                      <strong>Tidsavstånd:</strong> {Math.abs(contradiction.timestamp2 - contradiction.timestamp1).toFixed(0)} sekunder mellan påståenden
                    </p>
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Legend */}
      <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-4">
        <h5 className="text-sm font-semibold mb-3 text-slate-300">Förklaring</h5>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="text-xs text-slate-400">Hög allvarlighetsgrad</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <span className="text-xs text-slate-400">Medelhög allvarlighetsgrad</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-xs text-slate-400">Låg allvarlighetsgrad</span>
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-3">
          Klicka på en nod för att se detaljerad information. Linjer visar temporala kopplingar mellan motsägelser.
        </p>
      </div>
    </div>
  );
}
