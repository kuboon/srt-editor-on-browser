#!/usr/bin/env -S deno run --allow-read --allow-net

const PORT = 8000;

// Read and prepare files
async function readAppBundle() {
  try {
    let srtParser = await Deno.readTextFile("./src/srtParser.ts");
    let app = await Deno.readTextFile("./src/app.tsx");
    
    // Remove TypeScript interfaces and types
    srtParser = srtParser
      .replace(/export interface [\s\S]*?^}/gm, '')
      .replace(/: SubtitleEntry\[\]/g, '')
      .replace(/: SubtitleEntry/g, '')
      .replace(/: string/g, '')
      .replace(/: number/g, '')
      .replace(/export /g, '');

    app = app
      .replace(/import .*?;?\n/g, '')
      .replace(/export default App;/g, '');
    
    return `// SRT Editor - Built with Deno 2 and Preact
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
  } catch (error) {
    console.error("Error reading files:", error);
    return "";
  }
}

const appCode = await readAppBundle();

Deno.serve({ port: PORT }, async (req) => {
  const url = new URL(req.url);
  
  if (url.pathname === "/app.js") {
    return new Response(appCode, {
      headers: { "content-type": "application/javascript" },
    });
  }
  
  if (url.pathname === "/" || url.pathname === "/index.html") {
    const html = await Deno.readTextFile("./index.html");
    return new Response(html, {
      headers: { "content-type": "text/html" },
    });
  }

  return new Response("Not Found", { status: 404 });
});

console.log(`🚀 Development server running at http://localhost:${PORT}/`);
