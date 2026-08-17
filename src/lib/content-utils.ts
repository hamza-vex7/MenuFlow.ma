/** Allow only a small safe HTML subset for rich CMS content. */
const ALLOWED_TAGS = new Set(["b", "strong", "i", "em", "a", "ul", "ol", "li", "br", "p"]);

export function sanitizeRichText(input: string): string {
  let html = input
    .replace(/<\s*script[\s\S]*?>[\s\S]*?<\s*\/\s*script\s*>/gi, "")
    .replace(/<\s*style[\s\S]*?>[\s\S]*?<\s*\/\s*style\s*>/gi, "")
    .replace(/on\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");

  html = html.replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (match, tag: string, attrs: string) => {
    const name = tag.toLowerCase();
    if (!ALLOWED_TAGS.has(name)) return "";
    if (match.startsWith("</")) return `</${name}>`;
    if (name === "br") return "<br />";
    if (name === "a") {
      const hrefMatch = attrs.match(/href\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const href = (hrefMatch?.[2] || hrefMatch?.[3] || hrefMatch?.[4] || "").trim();
      if (!href || !/^(https?:|mailto:|\/|#)/i.test(href)) return "<a>";
      return `<a href="${href.replace(/"/g, "&quot;")}" rel="noopener noreferrer">`;
    }
    return `<${name}>`;
  });

  return html;
}

export function extractVariables(text: string): string[] {
  const found = new Set<string>();
  const re = /\{([a-zA-Z][a-zA-Z0-9_]*)\}/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text))) {
    found.add(match[1]);
  }
  return [...found];
}

export function interpolate(template: string, vars?: Record<string, string | number | null | undefined>) {
  if (!vars) return template;
  return template.replace(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g, (full, name: string) => {
    const value = vars[name];
    if (value === undefined || value === null) return full;
    return String(value);
  });
}

export function missingRequiredVariables(template: string, required: string[] = []) {
  const present = new Set(extractVariables(template));
  return required.filter((name) => !present.has(name));
}
