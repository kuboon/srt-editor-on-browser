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
let srtParser = await Deno.readTextFile("./src/srtParser.ts");
let app = await Deno.readTextFile("./src/app.tsx");

// Remove TypeScript interfaces and types
srtParser = srtParser
  .replace(/export interface [\s\S]*?^}/gm, '')  // Remove interface declarations
  .replace(/: SubtitleEntry\[\]/g, '')
  .replace(/: SubtitleEntry/g, '')
  .replace(/: string/g, '')
  .replace(/: number/g, '')
  .replace(/export /g, '');

app = app
  .replace(/import .*?;?\n/g, '')  // Remove imports
  .replace(/export default App;/g, '');

// Create a combined module that can run in the browser
const bundledCode = `// SRT Editor - Built with Deno 2 and Preact
import { render } from 'https://unpkg.com/preact@10.19.3/dist/preact.module.js?module';
import { useState, useCallback } from 'https://unpkg.com/preact@10.19.3/hooks/dist/hooks.module.js?module';
import { html } from 'https://unpkg.com/htm@3.1.1/preact/index.module.js?module';

// SRT Parser
${srtParser}

// App Component
${app}

// Initialize app
render(App(), document.getElementById('app'));
`;

await Deno.writeTextFile("./dist/app.js", bundledCode);
console.log(`✓ Created dist/app.js`);

// Copy index.html to dist
const htmlContent = await Deno.readTextFile("./index.html");
await Deno.writeTextFile("./dist/index.html", htmlContent);
console.log(`✓ Copied index.html to dist/`);

console.log("\n✅ Build complete! Output is in dist/");

console.log("\n✅ Build complete! Output is in dist/");

console.log("\n✅ Build complete! Output is in dist/");

console.log("\n✅ Build complete! Output is in dist/");

console.log("\n✅ Build complete! Output is in dist/");

console.log("\n✅ Build complete! Output is in dist/");
