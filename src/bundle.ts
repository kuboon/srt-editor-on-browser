#!/usr/bin/env -S deno run --allow-read --allow-write --allow-run --allow-env --unsafely-ignore-certificate-errors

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

// Use deno bundle to bundle the application
const bundleCmd = new Deno.Command("deno", {
  args: [
    "bundle",
    "--unsafely-ignore-certificate-errors",
    "src/app.tsx",
    "dist/app.js",
  ],
  stdout: "inherit",
  stderr: "inherit",
});

const { code } = await bundleCmd.output();
if (code !== 0) {
  console.error("Bundle failed");
  Deno.exit(1);
}

console.log(`✓ Created dist/app.js`);

// Copy index.html to dist
const htmlContent = await Deno.readTextFile("./index.html");
await Deno.writeTextFile("./dist/index.html", htmlContent);
console.log(`✓ Copied index.html to dist/`);

// Copy style.css to dist
const cssContent = await Deno.readTextFile("./style.css");
await Deno.writeTextFile("./dist/style.css", cssContent);
console.log(`✓ Copied style.css to dist/`);

console.log("\n✅ Build complete! Output is in dist/");
