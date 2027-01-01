'use client'

import { useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { CATEGORIES, filterPublications, displayPublicationPrice, normalizedPrice } from '@/lib/publication-catalogue'
import PublicationFilters, { DEFAULT_FILTERS } from '@/components/PublicationFilters'

type Course = {
  id: string
  category?: string | null
  created_at?: string | null
  title: string
  instructor: string
  description: string
  about: string | null
  duration: string
  difficulty: string
  price: number
  lessons: number
  pdf_url?: string | null
  image_url?: string | null
  video_url?: string | null
}

const emptyForm = {
  title: '', instructor: '', description: '', about: '', category: '',
  duration: '', difficulty: 'Beginner', price: 0, lessons: 0,
  pdf_url: '',
  image_url: '',
}

// Reuse the same storage bucket and upload permissions as Manage Books.
const PDF_BUCKET = 'books'

export default function ManageCourses() {
  const [courses, setCourses] = useState<Course[]>([])
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [isPaid, setIsPaid] = useState(true)
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const busy = saving || deletingId !== null

  const fetchCourses = async () => {
    setLoading(true)
    try {
      const rows: Course[] = []
      for (let offset = 0; ; offset += 200) {
        const { data, error: fetchError } = await supabase.from('courses').select('*').order('created_at', { ascending: false }).order('id').range(offset, offset + 199)
        if (fetchError) throw new Error(fetchError.message)
        const batch = (data || []) as Course[]
        rows.push(...batch)
        if (batch.length < 200) break
      }
      setCourses(rows)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load courses. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void fetchCourses() }, [])

  const clearFile = () => {
    setPdfFile(null)
    if (fileInput.current) fileInput.current.value = ''
  }

  const resetForm = () => {
    setEditingId(null)
    setForm({ ...emptyForm })
    setIsPaid(true)
    clearFile()
    setError('')
  }

  const handleEdit = (course: Course) => {
    if (busy) return
    setEditingId(course.id)
    setIsPaid(Number(course.price) > 0)
    setForm({
      title: course.title || '', instructor: course.instructor || '', category: course.category || '',
      description: course.description || '', about: course.about || '',
      duration: course.duration || '', difficulty: course.difficulty || 'Beginner',
      price: Number(course.price) || 0, lessons: Number(course.lessons) || 0,
      pdf_url: course.pdf_url || '',
      image_url: course.image_url || '',
    })
    clearFile()
    setNotice('')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleFile = (file: File | null) => {
    setError('')
    if (!file) { clearFile(); return }
    if (!/\.pdf$/i.test(file.name) || (file.type && file.type !== 'application/pdf')) {
      clearFile()
      setError('Please choose a valid PDF file.')
      return
    }
    if (file.size === 0) {
      clearFile()
      setError('This PDF is empty. Please choose another file.')
      return
    }
    setPdfFile(file)
  }

  const handleAddOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    setError('')
    setNotice('')

    if (!pdfFile && !form.pdf_url) {
      setError('Please select a course PDF before saving.')
      return
    }
    const price = isPaid ? Number(form.price) : 0
    const lessons = Number(form.lessons)
    if (!Number.isFinite(price) || price < 0 || (isPaid && price < 0.01) || price > 9999999999.99 || Math.abs(price * 100 - Math.round(price * 100)) > 0.0001) {
      setError('Enter a price greater than zero for a paid course, or select Free.')
      return
    }
    if (!Number.isSafeInteger(lessons) || lessons < 1) {
      setError('Enter a whole number of lessons, at least one.')
      return
    }
    if (![form.title, form.instructor, form.description, form.duration].every(value => value.trim())) {
      setError('Please complete all required course details.')
      return
    }

    const coverUrl = form.image_url.trim()
    if (coverUrl) {
      try {
        if (new URL(coverUrl).protocol !== 'https:') throw new Error('Invalid protocol')
      } catch {
        setError('Enter a valid HTTPS cover image URL.')
        return
      }
    }
    setSaving(true)
    let pdfUrl = form.pdf_url
    try {
      if (pdfFile) {
        const signature = await pdfFile.slice(0, 5).text()
        if (signature !== '%PDF-') throw new Error('The selected file is not a valid PDF.')
        const path = `course-${crypto.randomUUID()}.pdf`
        const { error: uploadError } = await supabase.storage.from(PDF_BUCKET)
          .upload(path, pdfFile, { contentType: 'application/pdf', upsert: false })
        if (uploadError) throw new Error(`PDF upload failed: ${uploadError.message}`)
        const { data } = supabase.storage.from(PDF_BUCKET).getPublicUrl(path)
        pdfUrl = data.publicUrl
      }

      const courseData = {
        title: form.title.trim(), instructor: form.instructor.trim(),
        description: form.description.trim(), about: form.about.trim(),
        duration: form.duration.trim(), difficulty: form.difficulty,
        price, lessons, pdf_url: pdfUrl, category: form.category || null,
        image_url: coverUrl || null,
        // New and updated courses are PDF-only. Existing untouched courses are not changed.
        video_url: '',
      }
      const { data: saved, error: saveError } = await (editingId
        ? supabase.from('courses').update(courseData).eq('id', editingId)
        : supabase.from('courses').insert(courseData)).select('id,price').single()
      if (saveError || !saved || normalizedPrice(saved.price) !== price) {
        // Keep a successfully uploaded URL so a retry does not upload the same PDF twice.
        if (pdfUrl !== form.pdf_url) {
          setForm(previous => ({ ...previous, pdf_url: pdfUrl }))
          clearFile()
        }
        throw new Error(saveError?.message || 'Unable to confirm the saved price.')
      }
      const wasEditing = Boolean(editingId)
      resetForm()
      setNotice(`${wasEditing ? 'Course updated' : 'Course added'} successfully · ${displayPublicationPrice(price)}`)
      await fetchCourses()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save course. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const copyShareLink = async (courseId: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/courses/${courseId}`)
      setNotice('Course link copied to clipboard.')
    } catch {
      setError('Unable to copy the link. Open the course page to copy its address.')
    }
  }

  const deleteCourse = async (course: Course) => {
    if (busy || !window.confirm(`Delete “${course.title}” from the course listing?`)) return
    setDeletingId(course.id)
    setError('')
    setNotice('')
    try {
      const { error: deleteError } = await supabase.from('courses').delete().eq('id', course.id).select('id').single()
      if (deleteError) throw new Error(deleteError.message)
      if (editingId === course.id) resetForm()
      // Do not delete stored PDFs: existing buyers may still rely on their links.
      setNotice('Course removed from the listing.')
      await fetchCourses()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete course.')
    } finally {
      setDeletingId(null)
    }
  }

  const visible = filterPublications(courses, filters)

  return (
    <div className="max-w-7xl mx-auto pt-24 pb-24 sm:py-32 px-4 sm:px-6">
      <h1 className="serif text-3xl sm:text-4xl mb-8">Manage Courses</h1>
      {error && <div role="alert" className="mb-5 p-4 rounded-xl bg-red-500/10 text-red-600 text-sm break-words">{error}</div>}
      {notice && <div role="status" className="mb-5 p-4 rounded-xl bg-green-500/10 text-green-600 text-sm">{notice}</div>}
      <div className="grid lg:grid-cols-2 gap-6 sm:gap-12">
        <div className="premium-card p-5 sm:p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">{editingId ? 'Edit Course' : 'Add New Course'}</h2>
            {editingId && <button type="button" disabled={busy} onClick={() => { resetForm(); setNotice('') }} className="text-xs text-muted hover:text-primary">Cancel Edit</button>}
          </div>
          <form onSubmit={handleAddOrUpdate} className="space-y-4">
            <fieldset disabled={busy} className="space-y-4 min-w-0 disabled:opacity-70">
              <div><label className="text-sm font-medium mb-2 block" htmlFor="course-title">Course title</label><input id="course-title" className="form-input" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
              <div><label className="text-sm font-medium mb-2 block" htmlFor="course-instructor">Instructor or publisher</label><input id="course-instructor" className="form-input" required value={form.instructor} onChange={e => setForm({ ...form, instructor: e.target.value })} /></div>
              <div><label className="text-sm font-medium mb-2 block" htmlFor="course-description">Short description</label><textarea id="course-description" className="form-input" rows={2} required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
              <div><label className="text-sm font-medium mb-2 block" htmlFor="course-about">About the course</label><textarea id="course-about" className="form-input" rows={4} value={form.about} onChange={e => setForm({ ...form, about: e.target.value })} /></div>
              <div><label className="text-sm font-medium mb-2 block" htmlFor="course-category">Category</label><select id="course-category" className="form-input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option value="">Uncategorized</option>{CATEGORIES.map(c => <option key={c.label}>{c.label}</option>)}</select></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium mb-2 block" htmlFor="course-duration">Duration</label><input id="course-duration" className="form-input" placeholder="e.g. 4 weeks" required value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} /></div>
                <div><label className="text-sm font-medium mb-2 block" htmlFor="course-difficulty">Difficulty</label><select id="course-difficulty" className="form-input" value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div>
                <div><label className="text-sm font-medium mb-2 block" htmlFor="course-lessons">Number of lessons</label><input id="course-lessons" type="number" min="1" step="1" className="form-input" required value={form.lessons} onChange={e => setForm({ ...form, lessons: Number(e.target.value) })} /></div>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Course pricing</label>
                <div className="flex gap-3">
                  <button type="button" aria-pressed={!isPaid} onClick={() => setIsPaid(false)} className={`flex-1 py-3 rounded-xl text-sm font-medium transition ${!isPaid ? 'bg-green-600 text-white' : 'bg-paper border border-black/5 text-muted'}`}>Free</button>
                  <button type="button" aria-pressed={isPaid} onClick={() => setIsPaid(true)} className={`flex-1 py-3 rounded-xl text-sm font-medium transition ${isPaid ? 'bg-primary text-white' : 'bg-paper border border-black/5 text-muted'}`}>Paid</button>
                </div>
              </div>
              {isPaid && <div><label htmlFor="course-price" className="text-sm font-medium mb-2 block">Price (NGN)</label><input id="course-price" type="number" min="0.01" step="0.01" required className="form-input" value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })} /></div>}
              <div>
                <label htmlFor="course-cover" className="text-sm font-medium mb-2 block">Course cover image URL (optional)</label>
                <input id="course-cover" type="url" className="form-input" placeholder="https://res.cloudinary.com/..." value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} />
                {form.image_url.startsWith('https://') && <img src={form.image_url} alt="Course cover preview" referrerPolicy="no-referrer" className="mt-3 h-36 max-w-full object-contain rounded-lg bg-paper" />}
              </div>
              <div className="pt-4 border-t border-black/5">
                <label htmlFor="course-pdf" className="text-sm font-medium mb-2 block">Course PDF file</label>
                {form.pdf_url && <div className="mb-3 text-sm text-green-600"><i className="fas fa-check-circle mr-2" />Current PDF saved. <a className="underline" href={form.pdf_url} target="_blank" rel="noopener noreferrer">View PDF</a></div>}
                <input ref={fileInput} id="course-pdf" type="file" accept=".pdf,application/pdf" onChange={e => handleFile(e.target.files?.[0] || null)} className="form-input !p-3 text-sm file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white" />
                <p className="mt-2 text-xs text-muted">{form.pdf_url ? 'Choose a new file only if you want to replace the current PDF.' : 'Select the complete course material in PDF format.'}</p>
                {pdfFile && <p className="mt-2 text-xs break-all text-muted">{pdfFile.name} · {(pdfFile.size / 1024 / 1024).toFixed(2)} MB <button type="button" onClick={clearFile} className="ml-2 underline text-primary">Remove</button></p>}
              </div>
              <button type="submit" disabled={busy} className="btn-primary w-full justify-center disabled:opacity-50">{saving ? 'Uploading and saving…' : editingId ? 'Update Course' : 'Add Course'}</button>
            </fieldset>
          </form>
        </div>
        <div>
          <h2 className="text-xl font-semibold mb-6">Existing Courses</h2>
          <PublicationFilters compact courses value={filters} onChange={setFilters} />
          <div className="space-y-4">
            {loading ? <div className="premium-card p-8 text-center text-muted">Loading courses…</div> : visible.map(course => (
              <div key={course.id} className="premium-card p-4 flex flex-col gap-3">
                <div className="flex justify-between items-start gap-3">
                  <div className="min-w-0">
                    <p className="font-medium break-words">{course.title}</p>
                    <p className="text-xs text-muted">{course.category || 'Uncategorized'} · {displayPublicationPrice(course.price)}</p>
                    <p className="mt-2 text-xs text-muted">{course.pdf_url ? 'PDF course' : course.video_url ? 'Existing video course · add PDF to convert' : 'PDF not uploaded'}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <button disabled={busy} onClick={() => handleEdit(course)} className="flex-1 min-w-[70px] py-2 rounded-lg bg-paper border border-black/5 hover:bg-black/5 transition text-ink font-medium disabled:opacity-50"><i className="fas fa-edit mr-1" /> Edit</button>
                  <button disabled={busy} onClick={() => void copyShareLink(course.id)} className="flex-1 min-w-[90px] py-2 rounded-lg bg-paper border border-black/5 hover:bg-black/5 transition text-ink font-medium disabled:opacity-50"><i className="fas fa-share-alt mr-1" /> Share Link</button>
                  <button disabled={busy} onClick={() => void deleteCourse(course)} className="flex-1 min-w-[70px] py-2 rounded-lg bg-red-500/10 text-red-600 hover:bg-red-500/20 transition font-medium disabled:opacity-50"><i className="fas fa-trash mr-1" /> {deletingId === course.id ? 'Deleting…' : 'Delete'}</button>
                </div>
              </div>
            ))}
            {!loading && visible.length === 0 && <div className="premium-card p-12 text-center text-muted">No courses match these filters.</div>}
          </div>
        </div>
      </div>
    </div>
  )
}

// FOC_COURSE_COVER_V1
