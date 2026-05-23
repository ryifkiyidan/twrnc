import * as fs from 'fs';
import * as path from 'path';

export interface CompileCssResult {
  css: string;
  cssPath: string;
}

/**
 * Ensures Tailwind v4 CSS entry exists and returns its path.
 * Full Oxide compilation runs via @tailwindcss/cli when available.
 */
export async function compileTailwindCss(
  projectRoot: string,
  cssEntryFile: string,
): Promise<CompileCssResult> {
  const cssPath = path.resolve(projectRoot, cssEntryFile);
  if (!fs.existsSync(cssPath)) {
    throw new Error(`twrnc: cssEntryFile not found: ${cssPath}`);
  }

  let css = fs.readFileSync(cssPath, 'utf8');

  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { execSync } = require('child_process') as typeof import('child_process');
    const outFile = path.join(projectRoot, '.twrnc', 'output.css');
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    execSync(`npx @tailwindcss/cli -i "${cssPath}" -o "${outFile}"`, {
      cwd: projectRoot,
      stdio: 'pipe',
    });
    css = fs.readFileSync(outFile, 'utf8');
  } catch {
    // CLI optional in CI — use source CSS
  }

  return { css, cssPath };
}
