import { AlertCircleIcon } from "lucide-react";

interface Props {
  title: string;
  description: string;
}

const ErrorState = ({ title, description }: Props) => {
  return (
    <div
      role="alert"
      className="flex h-full min-h-[50svh] flex-1 items-center justify-center px-8 py-4"
    >
      <div className="flex max-w-md flex-col items-center gap-5 rounded-2xl border bg-card p-10 text-center text-card-foreground">
        <AlertCircleIcon
          className="size-6 text-destructive"
          aria-hidden="true"
        />
        <div className="space-y-2">
          <p className="text-lg font-semibold">{title}</p>
          <p className="leading-7 text-muted-foreground">{description}</p>
        </div>
      </div>
    </div>
  );
};

export default ErrorState;
