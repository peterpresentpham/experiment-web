/**
 * Mermaid numbers lines after removing front matter and comments, and trimming the start. Returns
 * the matching line of the code as the user sees it, starting at 1.
 */
export function errorLine(code: string, message: string) {
  const reported = Number(/(?:Parse|Lexical) error on line (\d+)/.exec(message)?.[1]);
  if (!reported) return null;
  let inFrontMatter = false;
  let started = false;
  const visible: number[] = [];
  code.split('\n').forEach((raw, index) => {
    const line = raw.trim();
    if (inFrontMatter || (!started && line == '---')) {
      if (line == '---') inFrontMatter = !inFrontMatter;
      return;
    }
    if (line.startsWith('%%') || (!started && !line)) return;
    started = true;
    visible.push(index + 1);
  });
  return visible[Math.min(reported, visible.length) - 1] ?? null;
}
