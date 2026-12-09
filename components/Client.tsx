'use client'

import { useEffect, useRef, useState } from 'react'

export function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }: { children: React.ReactNode; className?: string; delay?: number; as?: 'div' | 'li' }) {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.setAttribute('data-shown', '')
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} data-reveal className={className} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  )
}

export function Nav() {
  const [solid, setSolid] = useState(false)
  const [dark, setDark] = useState(false)
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      setSolid(window.scrollY > 40)
      const under = document.elementsFromPoint(window.innerWidth / 2, 40).find((el) => !el.closest('header'))
      setDark(Boolean(under?.closest('[data-dark]')))
    }
    const queue = () => void (raf ||= requestAnimationFrame(check))
    check()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [])
  return (
    <header
      data-tone={dark ? 'dark' : 'light'}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${dark ? 'bg-stone-950/70 text-stone-100 backdrop-blur-md' : solid ? 'bg-white/80 backdrop-blur-md' : ''}`}
    >
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6 md:px-10">
        <a href="#top" className="font-display text-[22px] tracking-[0.32em]" aria-label="Ilvane, back to top">
          ILVANE
        </a>
        <nav aria-label="Main" className={`hidden items-center gap-9 text-sm md:flex ${dark ? 'text-stone-300' : 'text-stone-600'}`}>
          <a href="#calibre" className="transition hover:opacity-60">Calibre</a>
          <a href="#craft" className="transition hover:opacity-60">Craft</a>
          <a href="#editions" className="transition hover:opacity-60">Editions</a>
        </nav>
        <a href="#reserve" className={`border px-5 py-2.5 text-sm transition ${dark ? 'border-stone-100 hover:bg-stone-100 hover:text-stone-950' : 'border-stone-950 hover:bg-stone-950 hover:text-white'}`}>
          Private viewing
        </a>
      </div>
    </header>
  )
}
