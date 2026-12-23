import { CmsImage } from "@/components/CmsImage";
import { describePicture } from "@/lib/project-pictures";

/** A project's cover at full width, with a note when it is an illustration. */
export function ProjectPicture({
  src,
  title,
  sizes,
  priority,
}: {
  src: string;
  title: string;
  sizes: string;
  priority?: boolean;
}) {
  const known = describePicture(src);
  return (
    <figure>
      <CmsImage
        src={src}
        alt={known?.alt ?? `${title} preview`}
        width={1200}
        height={630}
        sizes={sizes}
        priority={priority}
        className="aspect-[40/21] w-full rounded-2xl border bg-muted object-cover"
      />
      {known?.illustration ? (
        <figcaption className="mt-2 text-sm text-muted-foreground">
          Illustration
        </figcaption>
      ) : null}
    </figure>
  );
}
