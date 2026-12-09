'use client'

import { useState } from 'react'

export function ViewingForm() {
  const [sent, setSent] = useState<string | null>(null)
  const [error, setError] = useState('')

  if (sent) {
    return (
      <div role="status" className="border border-stone-200 p-8">
        <p className="font-display text-3xl">Thank you, {sent}.</p>
        <p className="mt-2 text-stone-600">This is a concept site, so no request was sent. On a real one, we would be in touch within a day.</p>
      </div>
    )
  }

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        const name = String(f.get('name') || '').trim()
        const email = String(f.get('email') || '').trim()
        if (!name || !/^\S+@\S+\.\S+$/.test(email)) return setError('Add your name and a valid email address.')
        setSent(name.split(' ')[0])
      }}
    >
      {[
        ['name', 'Your name', 'text', 'name'],
        ['email', 'Email address', 'email', 'email'],
        ['city', 'City (optional)', 'text', 'address-level2'],
      ].map(([id, label, type, auto]) => (
        <label key={id} className="block">
          <span className="text-sm text-stone-500">{label}</span>
          <input
            name={id}
            type={type}
            autoComplete={auto}
            onChange={() => setError('')}
            className="mt-1 block w-full border-b border-stone-300 bg-transparent py-2.5 text-lg outline-none transition focus:border-stone-950"
          />
        </label>
      ))}
      {error && (
        <p role="alert" className="text-sm text-[#a8312a]">
          {error}
        </p>
      )}
      <button type="submit" className="w-full bg-stone-950 py-4 text-sm text-white transition hover:bg-rose">
        Request a viewing
      </button>
    </form>
  )
}
