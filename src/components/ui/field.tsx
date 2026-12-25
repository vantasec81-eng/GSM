import { cn } from "@/lib/utils";

type FieldProps = React.ComponentProps<"input"> & { label: string; name: string; description?: string };

export function Field({ label, name, description, className, ...props }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium">{label}</label>
      <input
        id={name}
        name={name}
        aria-describedby={description ? `${name}-description` : undefined}
        className={cn("h-10 w-full rounded-md border border-neutral-300 bg-white px-3 text-base disabled:bg-neutral-100", className)}
        {...props}
      />
      {description && <p id={`${name}-description`} className="text-xs text-neutral-600">{description}</p>}
    </div>
  );
}
