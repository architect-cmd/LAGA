'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Thermometer, Zap, MemoryStick } from 'lucide-react';

interface M4Stats {
  cpuUsage: number;
  temperature: number;
  memoryUsage: number;
  gpuUsage: number;
  isThrottling: boolean;
}

export function M4StatusIndicator() {
  const [stats, setStats] = useState<M4Stats>({
    cpuUsage: 0,
    temperature: 0,
    memoryUsage: 0,
    gpuUsage: 0,
    isThrottling: false,
  });

  useEffect(() => {
    // Simulate M4 performance monitoring
    const interval = setInterval(() => {
      setStats({
        cpuUsage: Math.random() * 60 + 20, // 20-80%
        temperature: Math.random() * 15 + 35, // 35-50°C
        memoryUsage: Math.random() * 40 + 30, // 30-70%
        gpuUsage: Math.random() * 50 + 10, // 10-60%
        isThrottling: Math.random() < 0.05, // 5% chance
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = () => {
    if (stats.isThrottling || stats.temperature > 45) return 'red';
    if (stats.cpuUsage > 70 || stats.temperature > 40) return 'yellow';
    return 'green';
  };

  const statusColor = getStatusColor();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-slate-800/50 border border-slate-600 rounded-lg p-3 min-w-[200px]"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <motion.div
            animate={{ 
              backgroundColor: statusColor === 'green' ? '#10b981' : statusColor === 'yellow' ? '#f59e0b' : '#ef4444'
            }}
            className="w-2 h-2 rounded-full"
          />
          <span className="text-sm font-medium text-slate-300">Mac M4 Status</span>
        </div>
        <Cpu className="w-4 h-4 text-slate-400" />
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center space-x-1">
          <Cpu className="w-3 h-3 text-blue-400" />
          <span className="text-slate-400">CPU:</span>
          <span className={`font-medium ${
            stats.cpuUsage > 70 ? 'text-red-400' : 'text-slate-300'
          }`}>
            {Math.round(stats.cpuUsage)}%
          </span>
        </div>

        <div className="flex items-center space-x-1">
          <Thermometer className="w-3 h-3 text-orange-400" />
          <span className="text-slate-400">Temp:</span>
          <span className={`font-medium ${
            stats.temperature > 45 ? 'text-red-400' : stats.temperature > 40 ? 'text-yellow-400' : 'text-slate-300'
          }`}>
            {Math.round(stats.temperature)}°C
          </span>
        </div>

        <div className="flex items-center space-x-1">
          <MemoryStick className="w-3 h-3 text-purple-400" />
          <span className="text-slate-400">RAM:</span>
          <span className="text-slate-300 font-medium">
            {Math.round(stats.memoryUsage)}%
          </span>
        </div>

        <div className="flex items-center space-x-1">
          <Zap className="w-3 h-3 text-yellow-400" />
          <span className="text-slate-400">GPU:</span>
          <span className="text-slate-300 font-medium">
            {Math.round(stats.gpuUsage)}%
          </span>
        </div>
      </div>

      {stats.isThrottling && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-2 text-xs text-red-400 flex items-center space-x-1"
        >
          <Thermometer className="w-3 h-3" />
          <span>Thermal throttling</span>
        </motion.div>
      )}
    </motion.div>
  );
}