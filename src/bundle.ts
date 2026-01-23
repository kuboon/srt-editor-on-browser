#!/usr/bin/env -S deno run --allow-read --allow-write

const distDir = "./dist";

// Ensure dist directory exists
try {
  await Deno.mkdir(distDir, { recursive: true });
} catch (error) {
  if (!(error instanceof Deno.errors.AlreadyExists)) {
    throw error;
  }
}

console.log("Building application...");

// Read source files
const srtParser = await Deno.readTextFile("./src/srtParser.ts");
const app = await Deno.readTextFile("./src/app.tsx");

// Create a combined module that can run in the browser
const bundledCode = `
// Import Preact from CDN
import { h, render } from 'https://esm.sh/preact@10.19.3';
import { useState, useCallback } from 'https://esm.sh/preact@10.19.3/hooks';

// SRT Parser
${srtParser.replace('export ', '')}

// App Component
${app.replace(/^import .+$/gm, '').replace('export default App;', '')}

// Initialize app
render(h(App), document.getElementById('app'));
`;

await Deno.writeTextFile("./dist/app.js", bundledCode);
console.log(`✓ Created dist/app.js`);

// Copy index.html to dist
const htmlContent = await Deno.readTextFile("./index.html");
await Deno.writeTextFile("./dist/index.html", htmlContent);
console.log(`✓ Copied index.html to dist/`);

console.log("\n✅ Build complete! Output is in dist/");
