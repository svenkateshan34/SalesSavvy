import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(__dirname, '..');
const rootDir = path.resolve(frontendDir, '..');
const docsDir = path.join(rootDir, 'docs');
const distDir = path.join(frontendDir, 'dist');

const repoName = process.env.PAGES_REPO_NAME || 'SalesSavvy';
const basePath = process.env.VITE_BASE_PATH || `/${repoName}/`;

execSync('npx vite build', {
  cwd: frontendDir,
  stdio: 'inherit',
  env: {
    ...process.env,
    VITE_BASE_PATH: basePath,
    VITE_USE_HASH_ROUTER: 'true',
    VITE_PAGES_DEMO: process.env.VITE_PAGES_DEMO || 'true'
  }
});

fs.rmSync(docsDir, { recursive: true, force: true });
fs.cpSync(distDir, docsDir, { recursive: true });
fs.copyFileSync(path.join(docsDir, 'index.html'), path.join(docsDir, '404.html'));
fs.writeFileSync(path.join(docsDir, '.nojekyll'), '');

console.log(`GitHub Pages bundle generated in ${docsDir} with base "${basePath}".`);
