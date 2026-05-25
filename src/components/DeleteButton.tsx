"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

interface DeleteButtonProps {
  action: () => Promise<void>;
  label?: string;
  confirmText?: string;
}

export default function DeleteButton({
  action,
  label = "Excluir",
  confirmText = "Tem certeza que deseja excluir?",
}: DeleteButtonProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (confirm(confirmText)) {
          startTransition(async () => {
            await action();
            router.refresh();
          });
        }
      }}
      className="text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
    >
      {isPending ? "Excluindo…" : label}
    </button>
  );
}
