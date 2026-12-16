"use client";

// Shown when the database does not answer, instead of an empty or wrong page.
export default function LoadError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="plum-glow grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="text-lg text-gold">សូមព្យាយាមម្តងទៀត</p>
        <p className="mt-2 text-sm text-cream/85">The page could not load right now. Please try again in a moment.</p>
        <button onClick={() => retry()} className="mt-5 rounded-full bg-gold px-6 py-3 font-semibold text-plum">ព្យាយាមម្តងទៀត · Try again</button>
      </div>
    </main>
  );
}
