import { Reveal } from './Client'
import { EditionCard } from './EditionCard'
import { ViewingForm } from './ViewingForm'

const FIGURES = [
  { value: '41', unit: 'mm', text: 'Case diameter in 18k rose gold, 10.4 mm thin' },
  { value: '72', unit: 'h', text: 'Power reserve, wound by a solid gold rotor' },
  { value: '28,800', unit: '', text: 'Vibrations an hour, regulated in five positions' },
  { value: '50', unit: 'm', text: 'Water resistance, with a screwed caseback' },
]

export function Figures() {
  return (
    <section aria-label="Specifications" className="mx-auto max-w-[1440px] px-6 pt-10 md:px-10">
      <ul className="grid border-t border-stone-200 sm:grid-cols-2 lg:grid-cols-4">
        {FIGURES.map((f, i) => (
          <Reveal as="li" key={f.text} delay={i * 90} className="border-b border-stone-200 py-8 sm:px-6 sm:first:pl-0 lg:border-b-0 lg:border-l lg:first:border-l-0">
            <p className="font-display text-5xl tracking-[-0.02em] md:text-6xl">
              {f.value}
              <span className="ml-1 text-2xl text-stone-400">{f.unit}</span>
            </p>
            <p className="mt-3 max-w-[240px] text-sm leading-relaxed text-stone-600">{f.text}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}

const FINISHES = [
  ['Côtes de Genève', 'Parallel waves cut across every bridge.'],
  ['Perlage', 'Overlapping circles grained into the main plate.'],
  ['Anglage', 'Ninety-two edges bevelled and polished by hand.'],
  ['Blued screws', 'Heated one by one until they turn cornflower blue.'],
  ['Open rotor', 'Solid 18k gold, skeletonised so the movement stays in view.'],
]

export function Finishes() {
  return (
    <section aria-labelledby="finishes" className="mx-auto grid max-w-[1440px] gap-12 px-6 py-28 md:px-10 md:py-36 lg:grid-cols-[1fr_1.4fr] lg:gap-24">
      <Reveal>
        <h2 id="finishes" className="font-display text-[clamp(2.2rem,4vw,3.6rem)] leading-[1.02] tracking-[-0.02em]">
          Finished by hand,
          <br />
          <em className="italic text-rose">even where no one looks.</em>
        </h2>
        <p className="mt-6 max-w-md text-[17px] leading-relaxed text-stone-600">
          Turn the watch over and the sapphire caseback shows the work. Every surface is decorated, including the ones hidden under the dial.
        </p>
      </Reveal>
      <ul className="border-t border-stone-200">
        {FINISHES.map(([name, text], i) => (
          <Reveal as="li" key={name} delay={i * 70} className="grid gap-1 border-b border-stone-200 py-6 sm:grid-cols-[220px_1fr] sm:gap-6">
            <span className="font-display text-2xl">{name}</span>
            <span className="text-stone-600 sm:pt-1.5">{text}</span>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}

const STEPS = [
  { title: 'Drawn', text: 'Every part starts as a pencil drawing at ten times its size, so the proportions are right before a single tool is cut.' },
  { title: 'Finished', text: 'Bridges, plates and screws are decorated by hand. A single bridge can take a full day.' },
  { title: 'Regulated', text: 'Each watch is timed for three weeks in five positions and three temperatures before it leaves the bench.' },
]

export function Craft() {
  return (
    <section id="craft" data-dark className="scroll-mt-20 bg-stone-950 text-stone-100">
      <div className="mx-auto max-w-[1440px] px-6 py-28 md:px-10 md:py-40">
        <Reveal>
          <p className="font-display max-w-5xl text-[clamp(2rem,4.4vw,4rem)] leading-[1.08] tracking-[-0.015em]">
            One person builds your watch. When it is finished, <em className="italic text-[#e8b59a]">they sign the inside of the caseback</em> with
            their initials and the date.
          </p>
        </Reveal>
        <div className="mt-20 grid gap-12 border-t border-white/15 pt-12 md:grid-cols-3 md:gap-10">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 110}>
              <h3 className="font-display text-3xl">{s.title}</h3>
              <p className="mt-3 max-w-sm leading-relaxed text-stone-400">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

const EDITIONS = [
  { dial: 'midnight', name: 'Midnight', note: 'Blue sunburst dial, rose gold hands', strapName: 'Chocolate alligator strap', price: '$38,400', strap: ['#2a1d17', '#c9a98c'] },
  { dial: 'ivory', name: 'Ivory', note: 'Ivory sunburst dial, rose gold hands', strapName: 'Black alligator strap', price: '$41,900', strap: ['#141313', '#8c8580'] },
  { dial: 'forest', name: 'Forest', note: 'Green sunburst dial, limited to 88 pieces', strapName: 'Tan alligator strap', price: '$39,800', strap: ['#6b4126', '#e2c7a6'] },
] as const

export function Editions() {
  return (
    <section id="editions" className="mx-auto max-w-[1440px] scroll-mt-20 px-6 py-28 md:px-10 md:py-40">
      <Reveal className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="font-display text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[1] tracking-[-0.02em]">Three dials.</h2>
        <p className="max-w-sm text-stone-600">The same case and movement, with the dial and strap made three ways. Each one is numbered on the caseback. Hover to turn it.</p>
      </Reveal>
      <div className="mt-16 grid gap-14 md:grid-cols-3 md:gap-10">
        {EDITIONS.map((e, i) => (
          <Reveal key={e.name} delay={i * 110}>
            <EditionCard order={i} dial={e.dial} name={e.name} note={e.note} price={e.price} strap={[...e.strap]} strapName={e.strapName} />
          </Reveal>
        ))}
      </div>
    </section>
  )
}

export function Reserve() {
  return (
    <section id="reserve" className="scroll-mt-20 border-t border-stone-200">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-6 py-28 md:px-10 md:py-36 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <Reveal>
          <h2 className="font-display text-[clamp(2.8rem,6vw,5.6rem)] leading-[0.95] tracking-[-0.02em]">
            See it on
            <br />
            <em className="italic text-rose">your wrist.</em>
          </h2>
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-stone-600">
            Book an hour with us. We will bring all three dials, size the strap and answer every question about the movement.
          </p>
        </Reveal>
        <Reveal delay={120}>
          <ViewingForm />
        </Reveal>
      </div>
      <footer className="border-t border-stone-200">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-stone-500 md:px-10">
          <span className="font-display text-lg tracking-[0.32em] text-stone-950">ILVANE</span>
          <span>Ilvane is a fictional brand made for a frontend portfolio. The watch is built in Three.js.</span>
        </div>
      </footer>
    </section>
  )
}
