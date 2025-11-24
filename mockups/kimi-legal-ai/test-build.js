const { execSync } = require('child_process');
const path = require('path');

try {
  console.log('Testing Next.js build...');
  const output = execSync('npx next build', {
    cwd: path.join(__dirname),
    stdio: 'pipe',
    encoding: 'utf8'
  });
  console.log('Build successful:', output);
} catch (error) {
  console.error('Build failed:', error.stdout);
  console.error('Build error:', error.stderr);
}