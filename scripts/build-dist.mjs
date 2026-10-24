import { cpSync, existsSync, mkdirSync, copyFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const distDir = join(root, "dist");

mkdirSync(distDir, { recursive: true });

const filesToCopy = [
  "index.html",
  "404.html",
  ".nojekyll",
  "favicon.svg",
  "og.jpg",
  "manifest.json",
  "README.md",
];

for (const file of filesToCopy) {
  const srcPath = join(root, file);
  if (existsSync(srcPath)) {
    copyFileSync(srcPath, join(distDir, file));
    console.log(`[build-dist] Copied ${file} -> dist/${file}`);
  }
}

const dirsToCopy = [
  ["assets", "assets"],
  ["public", ""],
  ["screenshots", "screenshots"],
];

for (const [src, target] of dirsToCopy) {
  const srcPath = join(root, src);
  const targetPath = target ? join(distDir, target) : distDir;
  if (existsSync(srcPath)) {
    mkdirSync(targetPath, { recursive: true });
    cpSync(srcPath, targetPath, { recursive: true });
    console.log(`[build-dist] Copied directory ${src} -> dist/${target || ""}`);
  }
}

// Also check if .vercel/output/static exists and copy its assets
const vercelStatic = join(root, ".vercel/output/static");
if (existsSync(vercelStatic)) {
  cpSync(vercelStatic, distDir, { recursive: true });
  console.log(`[build-dist] Synced .vercel/output/static -> dist/`);
}

// Ensure index.html in dist has production assets
const distIndex = join(distDir, "index.html");
if (existsSync(distIndex)) {
  console.log(`[build-dist] Verified dist/index.html exists and is ready for upload!`);
}

console.log("[build-dist] Successfully populated dist/ directory with build artifacts!");
