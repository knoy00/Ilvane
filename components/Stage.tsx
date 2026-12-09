'use client'

import Lenis from 'lenis'
import dynamic from 'next/dynamic'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { scroll } from './watch/scroll'
import { DIALS, type DialId } from './watch/textures'
import { LABEL_UP, LABELS, type Layer } from './watch/Watch'

const Canvas3D = dynamic(() => import('./watch/Canvas3D'), { ssr: false })
const Scene = dynamic(() => import('./watch/Scene'), { ssr: false })

type Ctx = { dial: DialId; setDial(d: DialId): void; serif: string | null; warm: number }
const DialCtx = createContext<Ctx>({ dial: 'midnight', setDial: () => {}, serif: null, warm: 0 })

export function Experience({ children }: { children: React.ReactNode }) {
  const [dial, setDial] = useState<DialId>('midnight')
  const [serif, setSerif] = useState<string | null>(null)
  const [warm, setWarm] = useState(0)

  useEffect(() => {
    const family = getComputedStyle(document.documentElement).getPropertyValue('--ff-display').trim() || 'Georgia, serif'
    document.fonts.load(`500 112px ${family}`).finally(() => setSerif(family))
  }, [])

  useEffect(() => {
    if (!serif || warm >= 6) return
    const idle = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 1))
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout
    let job = 0
    const t = window.setTimeout(() => (job = idle(() => setWarm((w) => w + 1), { timeout: 1500 })), warm === 0 ? 2000 : 350)
    return () => {
      window.clearTimeout(t)
      cancelIdle(job)
    }
  }, [serif, warm])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    scroll.reduced = reduced
    const lenis = reduced ? null : new Lenis({ autoRaf: true, lerp: 0.09 })
    return () => lenis?.destroy()
  }, [])

  return (
    <DialCtx.Provider value={{ dial, setDial, serif, warm }}>
      {children}
      <Canvas3D />
    </DialCtx.Provider>
  )
}

export const useSerif = () => useContext(DialCtx).serif
export const useWarm = (n: number) => useContext(DialCtx).warm >= n

function useStageProgress(ref: React.RefObject<HTMLElement | null>, onChange: (p: number, el: HTMLElement) => void) {
  const cb = useRef(onChange)
  cb.current = onChange
  useEffect(() => {
    let raf = 0
    const tick = () => {
      const el = ref.current
      if (el) {
        const r = el.getBoundingClientRect()
        const p = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)))
        el.style.setProperty('--p', p.toFixed(4))
        cb.current(p, el)
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [ref])
}

function DialPicker() {
  const { dial, setDial } = useContext(DialCtx)
  return (
    <div role="radiogroup" aria-label="Dial colour" className="flex items-center gap-5">
      {(Object.keys(DIALS) as DialId[]).map((id) => (
        <button key={id} type="button" role="radio" aria-checked={dial === id} onClick={() => setDial(id)} className="group flex flex-col items-center gap-2 text-xs text-stone-500 aria-checked:text-stone-950">
          <span
            className="block size-9 rounded-full ring-1 ring-stone-300 ring-offset-[3px] transition group-aria-checked:ring-stone-950"
            style={{ background: `radial-gradient(circle at 35% 30%, ${DIALS[id].centre}, ${DIALS[id].edge})` }}
          />
          {DIALS[id].label}
        </button>
      ))}
    </div>
  )
}

export function HeroStage() {
  const wrap = useRef<HTMLElement>(null)
  const { dial, serif } = useContext(DialCtx)
  const start = useRef<{ x: number; y: number } | null>(null)

  useStageProgress(wrap, (p, el) => {
    scroll.p = p
    el.toggleAttribute('data-closeup', p > 0.85)
  })

  const onDown = (e: React.PointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY }
    scroll.drag.active = true
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onMove = (e: React.PointerEvent) => {
    if (!start.current) return
    scroll.drag.x = Math.max(-1.3, Math.min(1.3, (e.clientX - start.current.x) * 0.006))
    scroll.drag.y = Math.max(-0.7, Math.min(0.7, (e.clientY - start.current.y) * 0.005))
  }
  const onUp = () => {
    start.current = null
    scroll.drag = { x: 0, y: 0, active: false }
  }

  return (
    <section ref={wrap} id="top" aria-label="Ilvane Nocturne" className="relative h-[260vh]" style={{ '--p': 0 } as React.CSSProperties}>
      <div className="sticky top-0 z-[2] h-dvh overflow-hidden">
        {serif && <Scene dial={dial} serif={serif} />}

        <div
          aria-hidden
          className="drag-surface absolute inset-x-0 top-20 bottom-44 cursor-grab touch-pan-y active:cursor-grabbing"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        />

        <div className="fade-out pointer-events-none absolute inset-0">
          <div className="mx-auto flex h-full max-w-[1440px] flex-col justify-start px-6 pt-28 md:px-10 md:pt-36 lg:justify-center lg:pt-0">
            <div className="pointer-events-auto max-w-[560px]">
              <p className="text-sm tracking-[0.02em] text-stone-500">Ilvane Nocturne, reference IL 4101</p>
              <h1 className="font-display mt-4 text-[clamp(2.6rem,7vw,6.4rem)] leading-[0.95] tracking-[-0.02em]">
                Quiet hours,
                <br />
                <em className="italic text-rose">kept in gold.</em>
              </h1>
              <p className="mt-6 max-w-[400px] text-[15px] leading-relaxed text-stone-600 max-lg:hidden">
                An automatic watch in 18k rose gold with a sunburst dial, small seconds at six and a movement finished entirely by hand.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-6 max-lg:hidden">
                <a href="#reserve" className="bg-stone-950 px-7 py-3.5 text-sm text-white transition hover:bg-rose">
                  Book a private viewing
                </a>
                <a href="#calibre" className="text-sm underline decoration-stone-300 underline-offset-[6px] transition hover:decoration-stone-950">
                  Look inside
                </a>
              </div>
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-8 flex justify-center">
            <span className="flex flex-col items-center gap-3 text-xs text-stone-500">
              Scroll
              <span className="relative block h-10 w-px overflow-hidden bg-stone-200">
                <span className="scroll-cue absolute inset-x-0 top-0 h-4 bg-stone-900" />
              </span>
            </span>
          </div>
        </div>

        <div className="fade-in absolute inset-x-0 bottom-0">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-6 px-6 pb-8 md:px-10 md:pb-12">
            <div className="max-w-xl">
              <h2 className="font-display text-[clamp(1.9rem,3.6vw,3.2rem)] leading-[1.02] tracking-[-0.01em]">Forty-one millimetres of patience.</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-stone-600">Each case takes eleven days to polish. Drag the watch to turn it to the light.</p>
            </div>
            <DialPicker />
          </div>
        </div>
      </div>
    </section>
  )
}

export function InsideStage() {
  const wrap = useRef<HTMLElement>(null)
  const { dial, serif, warm } = useContext(DialCtx)
  const [near, setNear] = useState(false)

  useStageProgress(wrap, (p) => {
    scroll.x = p
  })

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '100% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section ref={wrap} id="calibre" aria-label="Inside the Nocturne" className="relative h-[320vh] scroll-mt-0 bg-[#faf8f5]" style={{ '--p': 0 } as React.CSSProperties}>
      <div className="sticky top-0 z-[2] h-dvh overflow-hidden">
        {serif && (near || warm >= 1) && <Scene dial={dial} serif={serif} mode="explode" />}

        <div ref={(d) => void (scroll.labelBox = d)} aria-hidden className="pointer-events-none absolute inset-0">
          {(Object.keys(LABELS) as Layer[]).map((l) => (
            <div key={l} ref={(d) => void (scroll.labels[l] = d)} className="absolute left-0 top-0 opacity-0 will-change-transform">
              <div
                className={`flex w-[120px] -translate-x-1/2 flex-col items-center text-center text-[11px] leading-snug text-stone-600 md:w-[160px] md:text-[12.5px] ${LABEL_UP[l] ? '-translate-y-full flex-col-reverse' : ''}`}
              >
                <span className={`h-6 w-px bg-stone-400 ${LABEL_UP[l] ? 'mt-2' : 'mb-2'}`} />
                {LABELS[l]}
              </div>
            </div>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-0">
          <div className="mx-auto flex h-full max-w-[1440px] flex-col justify-start px-6 pt-28 md:px-10 lg:justify-center lg:pt-0">
            <div className="max-w-[440px]">
              <h2 className="font-display text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[1] tracking-[-0.02em]">
                Calibre IL-01.
                <br />
                <em className="italic text-rose">Made to be looked at.</em>
              </h2>
              <p className="mt-6 text-[16px] leading-relaxed text-stone-600 max-md:hidden">
                Six layers, two hundred and twelve parts, one watchmaker. Keep scrolling and the watch opens up, so you can see how it is put together.
              </p>
              <p className="inside-end font-display mt-8 text-2xl italic text-stone-800 max-md:hidden">Everything here is moving: the gear train, the balance wheel, the rotor.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

const fmt = (mins: number) => {
  const m = Math.floor(mins) % 720
  const h = Math.floor(m / 60)
  const mm = String(m % 60).padStart(2, '0')
  return { time: `${h === 0 ? 12 : h}:${mm}`, half: mins >= 720 || mins < 0 ? 'am' : 'pm' }
}

export function NightStage() {
  const wrap = useRef<HTMLElement>(null)
  const time = useRef<HTMLSpanElement>(null)
  const half = useRef<HTMLSpanElement>(null)
  const { dial, serif, warm } = useContext(DialCtx)
  const [near, setNear] = useState(false)

  useStageProgress(wrap, (n, el) => {
    scroll.n = n
    const d = Math.min(1, Math.max(0, (n - 0.15) / 0.6))
    el.style.setProperty('--d', d.toFixed(4))
    el.toggleAttribute('data-dark', d > 0.5)
    const t = fmt(360 + 360 * Math.min(1, n / 0.9))
    if (time.current && time.current.textContent !== t.time) time.current.textContent = t.time
    if (half.current) half.current.textContent = n >= 0.9 ? 'am' : 'pm'
  })

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '100% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section ref={wrap} aria-label="After dark" className="night night-bg relative h-[300vh]" style={{ '--p': 0, '--d': 0 } as React.CSSProperties}>
      <div className="sticky top-0 z-[2] h-dvh overflow-hidden">
        {serif && (near || warm >= 2) && <Scene dial={dial} serif={serif} mode="night" />}

        <div className="pointer-events-none absolute inset-0">
          <div className="mx-auto flex h-full max-w-[1440px] flex-col justify-between px-6 pb-10 pt-28 md:px-10 md:pb-14 lg:pt-36">
            <div className="max-w-[460px]">
              <div className="grid">
                <h2 className="night-day font-display col-start-1 row-start-1 text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[1] tracking-[-0.02em]">
                  Wear it into
                  <br />
                  <em className="italic text-rose">the evening.</em>
                </h2>
                <h2 aria-hidden className="night-dark font-display col-start-1 row-start-1 text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[1] tracking-[-0.02em]">
                  And after dark,
                  <br />
                  <em className="italic text-[#8fffbf]">it still reads.</em>
                </h2>
              </div>
              <p className="night-text mt-6 text-[16px] leading-relaxed max-md:hidden">
                The hands and indices are filled with a luminous compound. It charges in daylight and glows for hours after the lights go out.
              </p>
            </div>
            <p className="night-text font-display flex items-baseline gap-3 tabular-nums" aria-hidden>
              <span ref={time} className="text-[clamp(3.5rem,9vw,8rem)] leading-none tracking-[-0.03em]">
                6:00
              </span>
              <span ref={half} className="text-2xl italic">
                pm
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
