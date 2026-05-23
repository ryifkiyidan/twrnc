import * as fs from 'fs';
import * as path from 'path';

const TW_TAGGED = /tw\s*`([^`]+)`/g;
const TW_STYLE = /tw\.style\s*\(\s*['"`]([^'"`]+)['"`]/g;
const TW_STYLE_MULTI = /tw\.style\s*\(\s*['"`]([^'"`]+)['"`]\s*,/g;

export function scanTwLiterals(projectRoot: string, sourceRoots: string[]): string[] {
  const classes = new Set<string>();

  const walk = (dir: string): void => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') {
          continue;
        }
        walk(full);
      } else if (/\.(tsx?|jsx?)$/.test(entry.name)) {
        const content = fs.readFileSync(full, 'utf8');
        extractFromSource(content, classes);
      }
    }
  };

  for (const root of sourceRoots) {
    walk(path.resolve(projectRoot, root));
  }

  return [...classes];
}

export function extractFromSource(source: string, into: Set<string>): void {
  for (const re of [TW_TAGGED, TW_STYLE, TW_STYLE_MULTI]) {
    let m: RegExpExecArray | null;
    re.lastIndex = 0;
    while ((m = re.exec(source)) !== null) {
      for (const cls of m[1].split(/\s+/)) {
        if (cls) into.add(cls);
      }
    }
  }
}
