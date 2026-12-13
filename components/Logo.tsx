import Link from "next/link";

/** A speech mark whose tail becomes a tick: complaint in, answer out. */
export function Logo() {
  return (
    <Link href="/" className="flex min-h-11 items-center gap-2 text-[17px] font-semibold tracking-[-0.02em]">
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 6a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4h-6l-5.2 4.6A.5.5 0 0 1 5 21.2V17a4 4 0 0 1-2-3.5z" fill="#17191c" />
        <path d="m8 9.6 3 3 5.2-5.4" fill="none" stroke="#85ced1" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      ProofPitch
    </Link>
  );
}
