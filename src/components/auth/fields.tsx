import { forwardRef, InputHTMLAttributes, ReactNode, useId, useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & { label: string; hint?: string; trailing?: ReactNode };

export const Field = forwardRef<HTMLInputElement, FieldProps>(({ label, hint, trailing, className, ...props }, ref) => {
  const id = useId();
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-foreground">{label}</label>
        {trailing}
      </div>
      <input ref={ref} id={id} aria-describedby={hint ? `${id}-hint` : undefined} className="auth-input" {...props} />
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
});
Field.displayName = "Field";

export const PasswordField = ({ label, hint, trailing, ...props }: FieldProps) => {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-foreground">{label}</label>
        {trailing}
      </div>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="auth-input pr-12"
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="focus-ring absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-lg text-muted-foreground hover:text-foreground"
        >
          {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
};

export const SubmitButton = ({ busy, children }: { busy: boolean; children: ReactNode }) => (
  <button
    type="submit"
    disabled={busy}
    className="focus-ring flex h-12 w-full items-center justify-center gap-2 rounded-full bg-tone font-semibold text-tone-foreground transition-[filter] duration-200 hover:brightness-110 disabled:opacity-60"
  >
    {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
    {children}
  </button>
);

export const Notice = ({ kind, children }: { kind: "error" | "success"; children: ReactNode }) => {
  const Icon = kind === "error" ? AlertCircle : CheckCircle2;
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={cn(
        "flex gap-3 rounded-lg border px-4 py-3 text-sm leading-relaxed",
        kind === "error" ? "border-destructive/50 bg-destructive/10" : "border-primary/40 bg-primary/10",
      )}
    >
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", kind === "error" ? "text-red-400" : "text-primary")} aria-hidden />
      <div>{children}</div>
    </div>
  );
};
