import Link from "next/link";
import { HeroCards } from "@/components/HeroCards";
import { HeroPreview } from "@/components/HeroPreview";
import { Logo } from "@/components/Logo";
import { ProofDemo } from "@/components/ProofDemo";
import { RunMap } from "@/components/RunMap";
import { SearchBox } from "@/components/SearchBox";
import { Services } from "@/components/Services";

const h2 = "font-display text-[34px] font-medium leading-[1.08] tracking-[-0.03em] text-balance sm:text-[48px]";
const wrap = "mx-auto max-w-[1240px] px-5";

function Section({ id, title, intro, children }: { id: string; title: string; intro: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`${wrap} scroll-mt-8 pt-28 sm:pt-36`}>
      <h2 id={`${id}-h`} className={h2}>{title}</h2>
      <p className="mb-10 mt-4 max-w-[560px] text-[17px] leading-7 text-ink-2 text-pretty">{intro}</p>
      {children}
    </section>
  );
}

export default function Home() {
  return (
    <>
      <header className="absolute inset-x-0 top-0 z-10">
        <nav aria-label="Main" className={`${wrap} flex items-center justify-between py-3`}>
          <Logo />
          <div className="flex items-center gap-1 text-sm font-medium">
            {[["#proof", "Proof"], ["#services", "Services"], ["#run", "How it works"]].map(([href, label]) => (
              <a key={href} href={href} className="hidden min-h-11 items-center px-3 text-ink-2 hover:text-ink md:flex">{label}</a>
            ))}
            <Link href="/run?sample=1" className="ml-2 flex min-h-11 items-center rounded-lg bg-ink px-4 text-white hover:bg-black">See a sample run</Link>
          </div>
        </nav>
      </header>

      <main>
        <section className="relative text-center">
          <div className="wash absolute inset-x-0 top-0 h-[calc(100%-180px)]" />
          <HeroCards />
          <div className={`${wrap} relative pt-32 sm:pt-40`}>
            <div className="mx-auto max-w-[760px]">
              <h1 className="font-display text-[42px] font-medium leading-[1.04] tracking-[-0.035em] text-balance sm:text-[68px]">Bad reviews are your best leads</h1>
              <p className="mx-auto mt-5 max-w-[540px] text-[17px] leading-7 text-ink-2 text-pretty">ProofPitch finds local businesses with a problem you can fix, then writes the email with the proof attached.</p>
              <div className="mt-10"><SearchBox /></div>
            </div>
            <div className="mx-auto mt-16 max-w-[1080px]"><HeroPreview /></div>
          </div>
        </section>

        <Section id="proof" title="Follow any sentence back to a customer" intro="Each quote is matched word for word against the page it came from. If the writer invents something, that paragraph is deleted before you see it.">
          <ProofDemo />
        </Section>
        <Section id="services" title="It only looks for work you do" intro="Pick what you sell. The agent changes which complaints it listens for and what it checks on each website.">
          <Services />
        </Section>
        <Section id="run" title="What happens when you press Find leads" intro="Each block is one request to the live web through Olostep. Nothing comes from an old lead database.">
          <RunMap />
        </Section>

        <section className={`${wrap} py-28 sm:py-36`}>
          <div className="wash rounded-3xl px-6 py-16 text-center sm:py-24">
            <h2 className={`${h2} mx-auto max-w-2xl`}>Someone in your city is losing a customer right now</h2>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <a href="#top" className="flex min-h-12 items-center rounded-lg bg-ink px-5 text-[15px] font-medium text-white hover:bg-black">Find them</a>
              <Link href="/run?sample=1&lead=s1" className="flex min-h-12 items-center rounded-lg border border-ink/10 bg-white px-5 text-[15px] font-medium hover:bg-hover">Read a sample pitch</Link>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-line py-8 text-sm text-muted">
        <div className={`${wrap} flex flex-wrap justify-between gap-3`}>
          <p>Reads public pages only. Never posts or sends for you.</p>
          <p>Web data by <a href="https://www.olostep.com" className="font-medium text-ink underline underline-offset-4">Olostep</a></p>
        </div>
      </footer>
    </>
  );
}
