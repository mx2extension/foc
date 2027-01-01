'use client'
import { useEffect, useId, useRef, useState } from 'react'
export default function PublicationShare({ title, kind }: { title: string; kind: 'book' | 'course' | 'provider' }) {
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState('')
  const [feedback, setFeedback] = useState('')
  const [nativeShare, setNativeShare] = useState(false)
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const manual = useRef<HTMLInputElement>(null)
  useEffect(() => {
    setUrl(window.location.origin + window.location.pathname)
    setNativeShare(typeof navigator.share === 'function')
  }, [])
  useEffect(() => {
    if (!open) return
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); trigger.current?.focus() } }
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', outside)
    return () => { document.removeEventListener('keydown', close); document.removeEventListener('pointerdown', outside) }
  }, [open])
  const text = encodeURIComponent(title)
  const encoded = encodeURIComponent(url)
  const options = [
    { label: 'WhatsApp', icon: 'fab fa-whatsapp', color: '#16864a', href: `https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}` },
    { label: 'Facebook', icon: 'fab fa-facebook-f', color: '#1877f2', href: `https://www.facebook.com/sharer/sharer.php?u=${encoded}` },
    { label: 'X', icon: 'fab fa-x-twitter', color: '#171717', href: `https://twitter.com/intent/tweet?text=${text}&url=${encoded}` },
    { label: 'LinkedIn', icon: 'fab fa-linkedin-in', color: '#0a66c2', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}` },
    { label: 'Telegram', icon: 'fab fa-telegram', color: '#229ed9', href: `https://t.me/share/url?url=${encoded}&text=${text}` },
  ]
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setFeedback('Link copied.')
    } catch {
      setFeedback('Select and copy the link below.')
      manual.current?.focus()
      manual.current?.select()
    }
  }
  async function shareMore() {
    try { await navigator.share({ title, text: title, url }); setFeedback('') }
    catch (e) { if (!(e instanceof DOMException && e.name === 'AbortError')) setFeedback('Choose one of the sharing options above.') }
  }
  return <div ref={root} className="relative">
    <button ref={trigger} type="button" aria-expanded={open} aria-controls={id} onClick={() => { setOpen(!open); setFeedback('') }} className="btn-secondary !py-2.5 !px-4 text-sm inline-flex items-center gap-2">
      <i className="fas fa-share-nodes" aria-hidden="true" /> Share this {kind}
    </button>
    {open && <div id={id} className="premium-card mt-3 max-w-md p-4 sm:p-5 rounded-xl shadow-sm">
      <div className="flex items-center justify-between mb-4"><h3 className="font-semibold text-sm">Share {kind}</h3><button type="button" aria-label="Close share options" onClick={() => { setOpen(false); trigger.current?.focus() }} className="p-2 text-muted"><i className="fas fa-times" aria-hidden="true" /></button></div>
      <div className="grid grid-cols-3 gap-3">
        {options.map(option => <a key={option.label} href={option.href} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 text-[11px] text-ink"><span style={{ backgroundColor: option.color }} className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg">{option.label === 'X' ? '𝕏' : <i className={option.icon} aria-hidden="true" />}</span>{option.label}</a>)}
        <button type="button" onClick={() => void copy()} className="flex flex-col items-center gap-1 text-[11px] text-ink"><span className="w-10 h-10 rounded-xl flex items-center justify-center bg-paper text-primary text-lg"><i className="fas fa-link" aria-hidden="true" /></span>Copy link</button>
      </div>
      {nativeShare && <button type="button" className="btn-secondary w-full justify-center mt-4 !py-2 text-xs" onClick={() => void shareMore()}>More sharing options</button>}
      <input ref={manual} aria-label="Publication link" readOnly value={url} onFocus={e => e.currentTarget.select()} className="form-input !text-xs mt-4" />
      {feedback && <p role="status" className="text-xs text-muted mt-2">{feedback}</p>}
    </div>}
  </div>
}
