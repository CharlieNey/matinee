import Image from "next/image";

/**
 * Responsive poster key art. Next serves an appropriately sized AVIF/WebP
 * variant while the parent frame guarantees stable layout. It intentionally
 * does not opacity-fade: WebKit can pause background-tab transitions.
 */
export function PosterImage({
  src,
  position,
  sizes,
  priority = false,
  fit = "cover",
}: {
  src: string;
  position?: string;
  sizes: string;
  priority?: boolean;
  /** `contain` shows the whole image (poster comparison, posters-2). */
  fit?: "cover" | "contain";
}) {
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes={sizes}
      priority={priority}
      quality={85}
      className={fit === "contain" ? "object-contain" : "object-cover"}
      style={{ objectPosition: position }}
    />
  );
}
