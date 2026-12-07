"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { useAuth } from "@/components/auth-provider";
import { formatFirebaseError } from "@/lib/errors";

export function SignInButton({
  label = "Sign in with Google",
  className = "btn btn-primary",
  icon,
}: {
  label?: string;
  className?: string;
  icon?: ReactNode;
}) {
  const { signInWithGoogle } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        className={className}
        disabled={pending}
        title={icon ? label : undefined}
        onClick={() => {
          setPending(true);
          setError(null);
          void signInWithGoogle()
            .catch((signInError: unknown) => setError(formatFirebaseError(signInError)))
            .finally(() => setPending(false));
        }}
      >
        {icon ? (
          <>
            {icon}
            <span className="sr-only">{pending ? "Opening Google…" : label}</span>
          </>
        ) : pending ? "Opening Google…" : label}
      </button>
      {error ? <p className="text-sm text-clay">{error}</p> : null}
    </div>
  );
}
