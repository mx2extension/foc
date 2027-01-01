'use client'
import { useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { CATEGORIES, displayPublicationPrice, filterPublications, normalizedPrice } from '@/lib/publication-catalogue'
import type { Publication } from '@/lib/publication-catalogue'
import PublicationFilters, { DEFAULT_FILTERS } from '@/components/PublicationFilters'

type BookRow = Publication & { about?: string | null; download_url?: string | null }
const DEFAULT_BG = 'linear-gradient(135deg, #1A1A1A, #C1121F)'
const empty = { title: '', author: '', description: '', about: '', price: '', category: '', pages: '', download_url: '', image_url: '', bg: DEFAULT_BG }
const colours = [
  [DEFAULT_BG, 'Charcoal & Red'], ['linear-gradient(135deg, #C1121F, #6b0a12)', 'Deep Red'],
  ['linear-gradient(135deg, #D4A017, #8a6a0e)', 'Harvest Gold'], ['linear-gradient(135deg, #1A1A1A, #4a4a4a)', 'Dark Charcoal'],
  ['linear-gradient(135deg, #2d2d2d, #D4A017)', 'Charcoal & Gold'], ['linear-gradient(135deg, #C1121F, #D4A017)', 'Red & Gold'],
]
export default function ManageBooks() {
  const [books, setBooks] = useState<BookRow[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ ...empty })
  const [isPaid, setIsPaid] = useState(true)
  const [file, setFile] = useState<File | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS })
  async function fetchBooks() {
    setLoading(true)
    try {
      const rows: BookRow[] = []
      for (let offset = 0; ; offset += 200) {
        const { data, error } = await supabase.from('books').select('*').order('created_at', { ascending: false }).order('id').range(offset, offset + 199)
        if (error) throw new Error(error.message)
        const batch = (data || []) as BookRow[]
        rows.push(...batch)
        if (batch.length < 200) break
      }
      setBooks(rows)
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load books.') }
    finally { setLoading(false) }
  }
  useEffect(() => { void fetchBooks() }, [])
  function clearFile() { setFile(null); if (fileInput.current) fileInput.current.value = '' }
  function reset() { setEditingId(null); setForm({ ...empty }); setIsPaid(true); clearFile(); setError('') }
  function edit(b: BookRow) {
    setEditingId(b.id); setIsPaid((normalizedPrice(b.price) || 0) > 0)
    setForm({ title: b.title || '', author: b.author || '', description: b.description || '', about: b.about || '', price: b.price == null ? '' : String(b.price), category: b.category || '', pages: b.pages == null ? '' : String(b.pages), download_url: b.download_url || '', image_url: b.cover_config?.image_url || '', bg: b.cover_config?.bg || DEFAULT_BG })
    clearFile(); setError(''); setNotice(''); window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  async function save(e: React.FormEvent) {
    e.preventDefault(); if (busy) return; setError(''); setNotice('')
    const price = isPaid ? normalizedPrice(form.price) : 0
    const pages = form.pages.trim() === '' ? null : Number(form.pages)
    if (price === null || (isPaid && price < 0.01) || price > 9999999999.99 || Math.abs(price * 100 - Math.round(price * 100)) > 0.0001) { setError('Enter a valid positive price (up to two decimal places) or choose Free.'); return }
    if (pages !== null && (!Number.isInteger(pages) || pages < 1 || pages > 2147483647)) { setError('Number of pages must be a positive whole number.'); return }
    if (![form.title, form.author, form.description].every(x => x.trim())) { setError('Complete the title, author and short description.'); return }
    if (!editingId && !file && !form.download_url) { setError('Select a book PDF.'); return }
    if (form.image_url.trim()) { try { if (new URL(form.image_url.trim()).protocol !== 'https:') throw new Error() } catch { setError('Enter a valid HTTPS cover image URL.'); return } }
    setBusy(true)
    let downloadUrl = form.download_url
    try {
      if (file) {
        if (file.size === 0 || !/\.pdf$/i.test(file.name) || await file.slice(0, 5).text() !== '%PDF-') throw new Error('Choose a valid PDF file.')
        const key = `book-${crypto.randomUUID()}.pdf`
        const { error: uploadError } = await supabase.storage.from('books').upload(key, file, { contentType: 'application/pdf', upsert: false })
        if (uploadError) throw new Error('Upload failed: ' + uploadError.message)
        downloadUrl = supabase.storage.from('books').getPublicUrl(key).data.publicUrl
      }
      const existing = books.find(b => b.id === editingId)
      const bookData = { title: form.title.trim(), author: form.author.trim(), description: form.description.trim(), about: form.about.trim(), price, category: form.category || null, pages, download_url: downloadUrl, cover_config: { label: 'FOC PRESS', sub: 'Book', ...existing?.cover_config, image_url: form.image_url.trim() || null, bg: form.bg } }
      const result = await (editingId ? supabase.from('books').update(bookData).eq('id', editingId) : supabase.from('books').insert(bookData)).select('id,price').single()
      if (result.error || !result.data || normalizedPrice(result.data.price) !== price) throw new Error(result.error?.message || 'The saved price could not be confirmed.')
      const action = editingId ? 'updated' : 'added'
      reset(); setNotice(`Book ${action} successfully · ${displayPublicationPrice(price)}`); await fetchBooks()
    } catch (e) {
      // Retain a successfully uploaded URL if saving the record failed. Never delete existing PDFs.
      if (downloadUrl !== form.download_url) { setForm(previous => ({ ...previous, download_url: downloadUrl })); clearFile() }
      setError(e instanceof Error ? e.message : 'Unable to save book.')
    } finally { setBusy(false) }
  }
  async function remove(b: BookRow) {
    if (busy || !window.confirm(`Remove “${b.title}” from the catalogue? Its PDF will remain in storage.`)) return
    setBusy(true); setNotice(''); setError('')
    try {
      const { error } = await supabase.from('books').delete().eq('id', b.id).select('id').single()
      if (error) throw new Error(error.message)
      if (editingId === b.id) reset()
      setNotice('Book removed from the listing.'); await fetchBooks()
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to delete book.') }
    finally { setBusy(false) }
  }
  async function share(id: string) {
    const url = window.location.origin + '/books/' + id
    try { await navigator.clipboard.writeText(url); setNotice('Book link copied.') }
    catch { window.prompt('Copy this share link:', url) }
  }
  const visible = filterPublications(books, filters)
  const field = (label: string, key: 'title'|'author'|'image_url', required = false) => <label className="block text-sm font-medium">{label}<input className="form-input mt-2" required={required} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} /></label>
  return <div className="max-w-7xl mx-auto pt-24 pb-24 sm:py-32 px-4 sm:px-6">
    <h1 className="serif text-3xl sm:text-4xl mb-8">Manage Books</h1>
    {error && <div role="alert" className="mb-5 p-4 rounded-xl bg-red-500/10 text-red-600 text-sm break-words">{error}</div>}
    {notice && <div role="status" className="mb-5 p-4 rounded-xl bg-green-500/10 text-green-600 text-sm">{notice}</div>}
    <div className="grid lg:grid-cols-2 gap-6 sm:gap-12">
      <div className="premium-card p-5 sm:p-8">
        <div className="flex items-center justify-between mb-6"><h2 className="text-xl font-semibold">{editingId ? 'Edit Book' : 'Add New Book'}</h2>{editingId && <button type="button" disabled={busy} onClick={() => { reset(); setNotice('') }} className="text-xs text-muted">Cancel edit</button>}</div>
        <form onSubmit={save}><fieldset disabled={busy} className="space-y-4 min-w-0 disabled:opacity-70">
          {field('Title', 'title', true)}
          {field('Author / publisher', 'author', true)}
          <label className="block text-sm font-medium">Short Description<textarea className="form-input mt-2" rows={2} required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
          <label className="block text-sm font-medium">About Book<textarea className="form-input mt-2" rows={4} value={form.about} onChange={e => setForm({ ...form, about: e.target.value })} /></label>
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block text-sm font-medium">Category<select className="form-input mt-2" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option value="">Uncategorized</option>{CATEGORIES.map(c => <option key={c.label}>{c.label}</option>)}</select></label>
            <label className="block text-sm font-medium">Number of pages<input type="number" min="1" step="1" className="form-input mt-2" value={form.pages} placeholder="Optional" onChange={e => setForm({ ...form, pages: e.target.value })} /></label>
          </div>
          <div><p className="text-sm font-medium mb-2">Pricing</p><div className="flex gap-3">
            <button type="button" aria-pressed={!isPaid} onClick={() => setIsPaid(false)} className={`flex-1 py-3 rounded-xl text-sm ${!isPaid ? 'bg-green-600 text-white' : 'bg-paper border border-black/10 text-muted'}`}>Free</button>
            <button type="button" aria-pressed={isPaid} onClick={() => setIsPaid(true)} className={`flex-1 py-3 rounded-xl text-sm ${isPaid ? 'bg-primary text-white' : 'bg-paper border border-black/10 text-muted'}`}>Paid</button>
          </div></div>
          {isPaid && <label className="block text-sm font-medium">Price (NGN)<input type="number" min="0.01" step="0.01" required className="form-input mt-2" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></label>}
          <div><label htmlFor="book-pdf" className="text-sm font-medium block mb-2">Book PDF</label>
            {form.download_url && <p className="text-xs text-green-600 mb-2">Current PDF saved. Choose a new file only to replace it.</p>}
            <input id="book-pdf" ref={fileInput} type="file" accept=".pdf,application/pdf" className="form-input !p-3" onChange={e => setFile(e.target.files?.[0] || null)} />
            {file && <button type="button" className="text-xs text-primary underline mt-2" onClick={clearFile}>Remove selected file</button>}
          </div>
          {field('Book cover image URL (optional)', 'image_url')}
          {form.image_url.startsWith('https://') && <img src={form.image_url} alt="Cover preview" className="h-36 max-w-full object-contain rounded-md" referrerPolicy="no-referrer" />}
          <label className="block text-sm font-medium">Fallback cover colour<select className="form-input mt-2" value={form.bg} onChange={e => setForm({ ...form, bg: e.target.value })}>
            {!colours.some(([v]) => v === form.bg) && <option value={form.bg}>Current colour</option>}{colours.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></label>
          <button type="submit" className="btn-primary w-full justify-center disabled:opacity-50" disabled={busy}>{busy ? 'Saving…' : editingId ? 'Update Book' : 'Add Book'}</button>
        </fieldset></form>
      </div>
      <div><h2 className="text-xl font-semibold mb-5">Existing Books</h2><PublicationFilters compact value={filters} onChange={setFilters} />
        {loading ? <p role="status" className="text-muted py-8">Loading books…</p> : <div className="space-y-3">
          {visible.map(b => <div key={b.id} className="premium-card p-4 space-y-3">
            <div className="flex gap-3 items-center">{b.cover_config?.image_url && <img src={b.cover_config.image_url} className="w-10 h-14 object-contain rounded" alt="" />}<div className="min-w-0"><p className="font-medium break-words">{b.title}</p><p className="text-xs text-muted">{[b.category || 'Uncategorized', b.pages ? b.pages + ' pages' : '', displayPublicationPrice(b.price)].filter(Boolean).join(' · ')}</p></div></div>
            <div className="flex flex-wrap gap-2 text-xs"><button disabled={busy} onClick={() => edit(b)} className="flex-1 py-2 rounded-lg bg-paper border border-black/10">Edit</button><button disabled={busy} onClick={() => void share(b.id)} className="flex-1 py-2 rounded-lg bg-paper border border-black/10">Share link</button><button disabled={busy} onClick={() => void remove(b)} className="flex-1 py-2 rounded-lg bg-red-500/10 text-red-600">Delete</button></div>
          </div>)}
          {!visible.length && <p className="py-10 text-center text-muted">No books match these filters.</p>}
        </div>}
      </div>
    </div>
  </div>
}
