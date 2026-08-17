export interface EmbedFormat {
  label: "Direct URL" | "Markdown" | "HTML" | "BBCode";
  value: string;
}

/**
 * The four ways the prototype offers an uploaded image's URL. Pure, so the
 * escaping rules below stay testable.
 */
export function buildEmbedFormats(url: string, altText = ""): EmbedFormat[] {
  return [
    { label: "Direct URL", value: url },
    { label: "Markdown", value: `![${altText}](${url})` },
    {
      label: "HTML",
      // Attribute values are quoted, so a stray double quote in a URL would
      // break out of the tag.
      value: `<img src="${url.replaceAll('"', "&quot;")}" alt="${altText}" />`,
    },
    { label: "BBCode", value: `[img]${url}[/img]` },
  ];
}
