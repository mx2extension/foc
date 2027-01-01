type Provider = {country?: string | null; verification_status?: string | null; view_count?: number | null}
type Props = { providers: Provider[] | null; totalProviders: number | null; books: number | null; courses: number | null; searches: number | null }
const format = (n: number | null, partial = false) => n === null ? '—' : new Intl.NumberFormat('en').format(n) + (partial ? '+' : '')

export default function CampusReach({providers,totalProviders,books,courses,searches}: Props) {
  const partial = providers !== null && (totalProviders === null ? providers.length >= 1000 : providers.length < totalProviders)
  const countries = providers === null ? null : new Set(providers.map(p=>p.country?.trim().toLowerCase()).filter(Boolean)).size
  const visibleProviders = totalProviders ?? providers?.length ?? null
  const views = providers === null || !providers.some(p=>typeof p.view_count === 'number') ? null : providers.reduce((sum,p)=>sum+(Number(p.view_count)||0),0)
  const entries = [
    {label:'Countries represented',value:format(countries,partial),icon:'fa-earth-africa'},
    {label:'Approved providers',value:format(visibleProviders,partial&&totalProviders===null),icon:'fa-users'},
    {label:'Recorded searches · 30 days',value:format(searches),icon:'fa-magnifying-glass'},
    {label:'Books available',value:format(books),icon:'fa-book-open'},
    {label:'Courses available',value:format(courses),icon:'fa-graduation-cap'},
    {label:'Recorded profile views',value:format(views,partial),icon:'fa-eye'},
  ]
  return (
    <div className="rounded-2xl overflow-hidden border border-black/10" style={{background:'var(--surface)',color:'var(--text)'}}>
      <div className="p-5 sm:p-7" style={{background:'#1B1D22',color:'#FFF'}}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{color:'#E6C46F'}}>Campus reach</p>
            <h3 className="serif text-2xl sm:text-3xl leading-tight">A growing campus.</h3>
          </div>
          <i className="fas fa-earth-africa text-4xl sm:text-5xl shrink-0" style={{color:'#E6C46F'}} aria-hidden="true"/>
        </div>
        <p className="text-sm mt-3 text-white/75">People, knowledge and practical resources, connected in one place.</p>
      </div>
      <dl className="grid grid-cols-2 sm:grid-cols-3 gap-px" style={{background:'var(--surface-muted)'}}>
        {entries.map(entry=><div key={entry.label} className="min-w-0 p-4 sm:p-5 flex flex-col" style={{background:'var(--surface)'}}>
          <i className={`fas ${entry.icon} text-primary text-base mb-3`} aria-hidden="true"/>
          <dt className="order-3 text-xs sm:text-sm text-muted mt-2 leading-snug">{entry.label}</dt>
          <dd className="order-2 serif text-2xl sm:text-3xl leading-tight tabular-nums break-words">{entry.value}</dd>
        </div>)}
      </dl>
      <p className="px-4 sm:px-5 py-4 text-[11px] leading-relaxed text-muted">Search activity counts recorded search topics, not every search. Profile views are visits, not unique visitors. {partial?'Country coverage and view totals are minimums based on loaded listings. ':''}A dash means data is unavailable.</p>
    </div>
  )
}
