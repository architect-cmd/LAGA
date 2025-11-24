#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

console.log('Starting KIMI Legal AI development server...');

const child = spawn('npx', ['next', 'dev', '-p', '3002'], {
  cwd: path.join(__dirname),
  stdio: 'inherit',
  shell: true
});

child.on('error', (error) => {
  console.error('Failed to start development server:', error);
});

child.on('close', (code) => {
  console.log(`Development server exited with code ${code}`);
});

process.on('SIGINT', () => {
  child.kill('SIGINT');
});