import { IMAGES } from '../../lib/images';

export function About() {
  return (
    <section id="about" className="relative py-24 md:py-32 bg-ink-950 text-bone-50 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(80%_50%_at_80%_30%,rgba(200,169,106,0.12),transparent)]" />
      <div className="absolute inset-0 grain opacity-20" />

      <div className="container-page relative">
        <div className="grid grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="col-span-12 lg:col-span-6 order-2 lg:order-1">
            <div className="relative">
              <div className="grid grid-cols-6 gap-3 md:gap-4">
                <div className="col-span-4 row-span-2 relative overflow-hidden rounded-2xl border border-bone-50/10">
                  <img
                    src={IMAGES.studioInterior}
                    alt="Inside the studio — clean workstation and considered lighting"
                    className="h-full w-full object-cover aspect-[4/5]"
                  />
                </div>
                <div className="col-span-2 relative overflow-hidden rounded-2xl border border-bone-50/10">
                  <img
                    src={IMAGES.inkTools}
                    alt="Tattoo machine, ink, and tools laid out neatly"
                    className="h-full w-full object-cover aspect-square"
                  />
                </div>
                <div className="col-span-2 relative overflow-hidden rounded-2xl border border-bone-50/10">
                  <img
                    src={IMAGES.sketchbook}
                    alt="Artist sketchbook with custom tattoo designs"
                    className="h-full w-full object-cover aspect-square"
                  />
                </div>
                <div className="col-span-3 relative overflow-hidden rounded-2xl border border-bone-50/10">
                  <img
                    src={IMAGES.flashSheets}
                    alt="Flash sheets on the studio wall"
                    className="h-full w-full object-cover aspect-[4/3]"
                  />
                </div>
                <div className="col-span-3 relative overflow-hidden rounded-2xl border border-bone-50/10">
                  <img
                    src={IMAGES.workstation}
                    alt="Clean tattoo workstation with prepared tools"
                    className="h-full w-full object-cover aspect-[4/3]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-6 order-1 lg:order-2">
            <p className="eyebrow text-bone-100/60 mb-5">— The Studio</p>
            <h2 className="display-lg text-balance">
              A quiet, considered space — built for collaboration between
              <span className="italic font-light"> artist and client.</span>
            </h2>
            <p className="mt-7 text-bone-100/70 leading-relaxed text-pretty">
              We're a private studio operating by appointment only. Our work
              leans illustrative, fine line, and considered blackwork — always
              custom, always drawn for you. We take time with consultations
              because the artwork deserves it.
            </p>

            <div className="mt-10 grid grid-cols-2 gap-6 max-w-md">
              <Pillar number="01" label="Custom drawn" body="Original artwork only — no flash repeats." />
              <Pillar number="02" label="Single-use" body="Hospital-grade hygiene and disposables." />
              <Pillar number="03" label="Private studio" body="One client per session, no walk-ins." />
              <Pillar number="04" label="Aftercare" body="A thorough plan in hand before you leave." />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pillar({
  number,
  label,
  body,
}: {
  number: string;
  label: string;
  body: string;
}) {
  return (
    <div className="border-t border-bone-50/15 pt-4">
      <span className="text-[11px] tracking-widest-2 text-accent-gold/90">{number}</span>
      <p className="mt-2 font-display text-lg">{label}</p>
      <p className="mt-2 text-sm text-bone-100/60 leading-relaxed">{body}</p>
    </div>
  );
}
