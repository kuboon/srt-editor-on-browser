#!/usr/bin/env -S deno run --allow-read --allow-net --watch

import { serveDir } from "https://deno.land/std@0.210.0/http/file_server.ts";
import { bundle } from "https://deno.land/x/emit@0.38.2/mod.ts";

const PORT = 8000;

async function bundleApp() {
  const appPath = new URL("../src/app.tsx", import.meta.url);
  const result = await bundle(appPath, {
    compilerOptions: {
      jsx: "react-jsx",
      jsxImportSource: "preact",
    },
  });
  return result.code;
}

let cachedBundle = await bundleApp();

Deno.serve({ port: PORT }, async (req) => {
  const url = new URL(req.url);
  
  if (url.pathname === "/app.js") {
    // Serve the bundled app
    return new Response(cachedBundle, {
      headers: { "content-type": "application/javascript" },
    });
  }

  // Serve static files from the current directory
  return serveDir(req, {
    fsRoot: new URL("../", import.meta.url).pathname,
    quiet: true,
  });
});

console.log(`🚀 Development server running at http://localhost:${PORT}/`);
