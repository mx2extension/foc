'use client'
import { CATEGORIES, SORT_OPTIONS } from '@/lib/publication-catalogue'
export type Filters = { query: string; category: string; price: string; sort: string; difficulty: string }
export const DEFAULT_FILTERS: Filters = { query: '', category: 'all', price: 'all', sort: 'latest', difficulty: 'all' }
export default function PublicationFilters({ value, onChange, courses = false, compact = false }: { value: Filters; onChange: (v: Filters) => void; courses?: boolean; compact?: boolean }) {
  const update = (key: keyof Filters, v: string) => onChange({ ...value, [key]: v })
  const control = "w-full min-w-0 rounded-xl bg-paper text-ink border border-black/10 px-3 py-3 text-xs sm:text-sm focus:outline-none focus:border-primary"
  const select = (key: keyof Filters, label: string, options: { value: string; label: string }[]) =>
    <select value={value[key]} onChange={e => update(key, e.target.value)} aria-label={label} className={control}>{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
  return <div className={compact ? 'space-y-3 mb-5' : 'space-y-3 mb-8'}>
    <div className="relative">
      <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-muted text-sm" aria-hidden="true" />
      <input type="search" aria-label="Search publications" value={value.query} onChange={e => update('query', e.target.value)} placeholder={courses ? 'Search courses' : 'Search books'} className={control + ' !pl-10'} />
    </div>
    <div className={compact ? 'grid grid-cols-2 gap-2' : courses ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2' : 'grid grid-cols-2 sm:grid-cols-3 gap-2'}>
      {select('category', 'Category', [{ value: 'all', label: 'All categories' }, ...CATEGORIES.map(c => ({ value: c.label, label: c.label })), { value: 'uncategorized', label: 'Uncategorized' }])}
      {select('price', 'Price', [{ value: 'all', label: 'All prices' }, { value: 'free', label: 'Free' }, { value: 'paid', label: 'Paid' }])}
      {courses && select('difficulty', 'Course difficulty', [{ value: 'all', label: 'All levels' }, ...['Beginner', 'Intermediate', 'Advanced'].map(level => ({ value: level, label: level }))])}
      {select('sort', 'Sort by', SORT_OPTIONS.map(s => ({ ...s })))}
    </div>
    {Object.keys(DEFAULT_FILTERS).some(key => value[key as keyof Filters] !== DEFAULT_FILTERS[key as keyof Filters]) &&
      <button type="button" className="text-xs text-primary underline" onClick={() => onChange({ ...DEFAULT_FILTERS })}>Clear filters</button>}
  </div>
}
