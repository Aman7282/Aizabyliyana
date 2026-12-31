import { productSlug } from "@/lib/product-seo";
import sanitizeHtml from "sanitize-html";
import { isValidLibraryImageUrl } from "./media-library";

export const richPrefix = "<!--aiza-article-v1-->";

export function cleanArticle(html: string) {
  let issue = "";
  const images: string[] = [];
  const content = sanitizeHtml(html, {
    transformTags: {
      a(tagName, attribs) {
        const key = attribs.href?.match(/^\/products\/([\w-]+)$/)?.[1];
        if (key) attribs.href = "/products/" + productSlug(key);
        return { tagName, attribs };
      },
    },
    allowedTags: ["p", "br", "strong", "em", "u", "s", "h2", "h3", "ul", "ol", "li", "blockquote", "a", "img", "hr"],
    allowedAttributes: { a: ["href"], img: ["src", "alt"], ol: ["start"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowProtocolRelative: false,
    exclusiveFilter(frame) {
      if (frame.tag === "a" && !frame.attribs.href) {
        issue = "Check the article links. Use a website URL, email link or phone link.";
        return "excludeTag";
      }
      if (frame.tag === "img") {
        if (!isValidLibraryImageUrl(frame.attribs.src)) {
          issue = "Use the Image button to upload or select an article image.";
          return true;
        }
        images.push(frame.attribs.src);
        if (!frame.attribs.alt?.trim()) issue = "Select each article image and add alt text.";
      }
      return false;
    },
  });
  return { content, issue, images };
}

export function articleHtml(body: string) {
  if (body.startsWith(richPrefix)) return cleanArticle(body.slice(richPrefix.length)).content;
  return body.replace(/\r/g, "").split(/\n\s*\n/).map(block => {
    const tag = block.startsWith("## ") ? "h2" : "p";
    const text = block.replace(/^## /, "").replaceAll("&", "&amp;").replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;").replaceAll("\n", "<br>");
    return "<" + tag + ">" + text + "</" + tag + ">";
  }).join("");
}
