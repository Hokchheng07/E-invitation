"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

// Bottom sheet on phones, centred dialog on larger screens, built on <dialog>.
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
      className="m-0 mt-auto w-full max-w-none rounded-t-3xl border border-gold/30 bg-plum-deep p-0 text-cream backdrop:bg-black/60 backdrop:backdrop-blur-sm sm:m-auto sm:max-w-md sm:rounded-3xl"
    >
      <div className="relative max-h-[85dvh] overflow-y-auto px-6 pt-6 pb-8">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-gold/40 sm:hidden" />
        <button onClick={onClose} className="absolute top-4 right-4 rounded-full p-2 text-muted hover:text-cream" aria-label="Close">
          <X className="size-5" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
