import { mediaUrl } from "@/modules/media/constants";
import { parseInline, youtubeId, type Block } from "@/modules/articles/content";

function Text({ value }: { value: string }) {
  return parseInline(value).map((part, i) => {
    if (part.type === "bold") return <strong key={i}>{part.value}</strong>;
    if (part.type === "italic") return <em key={i}>{part.value}</em>;
    if (part.type === "link") {
      return <a key={i} href={part.href} rel="noopener noreferrer" target="_blank" className="text-brand-500 underline">{part.value}</a>;
    }
    return <span key={i}>{part.value}</span>;
  });
}

/** Rendu unique du contenu : la prévisualisation et le site public doivent l'utiliser. */
export function ArticleContent({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-5 text-lg leading-[1.7] break-words">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "paragraph":
            return <p key={index} className="whitespace-pre-line"><Text value={block.text} /></p>;
          case "heading": {
            const Tag = block.level === 2 ? "h2" : "h3";
            return <Tag key={index} className={block.level === 2 ? "pt-4 text-2xl font-bold" : "pt-2 text-xl font-bold"}>{block.text}</Tag>;
          }
          case "quote":
            return (
              <figure key={index} className="border-l-4 border-brand-500 pl-4">
                <blockquote className="whitespace-pre-line italic"><Text value={block.text} /></blockquote>
                {block.attribution && <figcaption className="mt-2 text-sm text-neutral-600">— {block.attribution}</figcaption>}
              </figure>
            );
          case "list": {
            const Tag = block.ordered ? "ol" : "ul";
            return (
              <Tag key={index} className={`space-y-1 pl-6 ${block.ordered ? "list-decimal" : "list-disc"}`}>
                {block.items.map((item, i) => <li key={i}><Text value={item} /></li>)}
              </Tag>
            );
          }
          case "image":
            return (
              <figure key={index}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaUrl(block.mediaId)} alt={block.alt} loading="lazy" className="w-full rounded-lg" />
                {block.caption && <figcaption className="mt-2 text-sm text-neutral-600">{block.caption}</figcaption>}
              </figure>
            );
          case "video":
            return (
              <iframe
                key={index}
                className="aspect-video w-full rounded-lg"
                src={`https://www.youtube-nocookie.com/embed/${youtubeId(block.url)}`}
                title="Vidéo YouTube"
                loading="lazy"
                sandbox="allow-scripts allow-same-origin allow-presentation"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            );
        }
      })}
    </div>
  );
}
