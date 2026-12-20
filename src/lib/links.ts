export function linkAttrs(href: string, current = false): Record<string, string> {
  return {
    ...(/^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {}),
    ...(current ? { "aria-current": "page" } : {}),
  };
}
