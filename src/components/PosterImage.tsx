import Image from "next/image";

/**
 * Responsive poster key art, always whole (`object-contain`): the parent
 * frame fixes the layout and paints any bare edge in the art's own colour.
 * Next serves an appropriately sized AVIF/WebP variant. It intentionally
 * does not opacity-fade: WebKit can pause background-tab transitions.
 */
export function PosterImage({
  src,
  sizes,
  priority = false,
}: {
  src: string;
  sizes: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes={sizes}
      priority={priority}
      quality={85}
      className="object-contain"
    />
  );
}
