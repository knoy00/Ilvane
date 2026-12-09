'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { useSerif, useWarm } from './Stage'
import type { DialId } from './watch/textures'

const Edition = dynamic(() => import('./watch/Edition'), { ssr: false })

type Props = { order: number; dial: DialId; name: string; note: string; price: string; strap: [string, string]; strapName: string }

export function EditionCard({ order, dial, name, note, price, strap, strapName }: Props) {
  const serif = useSerif()
  const box = useRef<HTMLDivElement>(null)
  const hover = useRef(false)
  const [near, setNear] = useState(false)
  const warm = useWarm(3 + order)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '100% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const set = (v: boolean) => void (hover.current = v)

  return (
    <article className="group" onPointerEnter={() => set(true)} onPointerLeave={() => set(false)}>
      <div
        ref={box}
        className="relative aspect-[4/5] overflow-hidden transition-colors duration-700"
        style={{ background: 'radial-gradient(120% 80% at 50% 45%, #fbfaf8 0%, #efebe5 70%, #e7e1d9 100%)' }}
      >
        <div aria-hidden className="absolute left-1/2 top-[56%] h-[10%] w-[58%] -translate-x-1/2 rounded-[50%] bg-stone-900/20 blur-2xl" />
        {serif && (near || warm) && <Edition dial={dial} serif={serif} strap={strap} hover={hover} />}
      </div>
      <div className="mt-6 flex items-baseline justify-between gap-4">
        <h3 className="font-display text-3xl">{name}</h3>
        <span className="text-stone-950">{price}</span>
      </div>
      <p className="mt-1 text-sm text-stone-500">{note}</p>
      <p className="mt-0.5 text-sm text-stone-500">{strapName}</p>
    </article>
  )
}
