import { Loader2 } from "lucide-react";

interface Props {
  title: string;
  description: string;
}

/**
 * The fallback while a page streams in. CSS only: an animation library here
 * would be downloaded by every page that uses it, and shown for a moment.
 */
const LoadingState = ({ title, description }: Props) => {
  return (
    <div
      role="status"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
    >
      <div className="flex max-w-xs flex-col items-center gap-6 rounded-2xl border bg-card p-8 text-center text-card-foreground">
        <Loader2
          className="size-10 animate-spin text-primary motion-reduce:animate-none"
          aria-hidden="true"
        />
        <div className="space-y-2">
          <p className="text-xl font-semibold">{title}</p>
          <p className="leading-relaxed text-muted-foreground">{description}</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingState;
