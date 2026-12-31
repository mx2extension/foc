import Hero from '@/components/Hero'
import Globe from '@/components/Globe'
import HomeSearch from '@/components/HomeSearch'
import ProviderCard from '@/components/ProviderCard'
import BookCover from '@/components/BookCover'
import type { Book } from '@/lib/book-cart'
import type { Course } from '@/lib/course-cart'
import { tools } from '@/lib/campus-toolkit'
import { guides } from '@/lib/campus-guides'
import Link from 'next/link'
import { supabase } from '@/lib/supabase/client'

// Refresh the public homepage catalogue periodically without querying on every visit.
export const revalidate = 120

function displayPrice(price: number) {
  const amount = Number(price)
  if (price == null || !Number.isFinite(amount)) return 'View details'
  return amount === 0 ? 'Free' : `₦${amount.toLocaleString('en-NG')}`
}

// Stock-photo backgrounds are decorative and never intercept interactions.
// Images use a single bounded, static layer rather than animated overlays.
const photography = {
  learning: 'https://images.unsplash.com/photo-1764213077313-41b4dc822d8c?auto=format&fit=crop&w=1200&q=65',
  career: 'https://images.unsplash.com/photo-1739298061679-eaca0f50c554?auto=format&fit=crop&w=1200&q=65',
  community: 'https://images.unsplash.com/photo-1661922030470-1519f30ac424?auto=format&fit=crop&w=1200&q=65',
}

function PhotoBackdrop({ src, base, position = 'center' }: {
  src: string
  base: string
  position?: string
}) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none" aria-hidden="true">
      <div
        className="absolute inset-y-0 right-0 w-full sm:w-[76%] h-full bg-cover bg-no-repeat opacity-[0.24] sm:opacity-[0.64]"
        style={{ backgroundImage: `url("${src}")`, backgroundPosition: position }}
      />
      <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${base} 4%, ${base} 27%, transparent 92%)` }} />
      <div className="absolute inset-0" style={{ background: `linear-gradient(0deg, ${base} 0%, transparent 65%)` }} />
    </div>
  )
}

// One quiet oversized icon in selected headers, not another navigation menu.
function HeaderIcon({ icon, color = 'var(--text)' }: { icon: string; color?: string }) {
  return (
    <div className="absolute top-5 right-4 sm:top-6 sm:right-10 pointer-events-none select-none overflow-hidden" aria-hidden="true">
      <i className={`fas ${icon} text-[82px] sm:text-[132px] lg:text-[176px]`} style={{ color, opacity: 0.055 }} />
    </div>
  )
}

function OpportunityPhone() {
  const categories = [
    { icon: 'fa-briefcase', title: 'Jobs & internships', detail: 'Employment and work experience', color: '#166534', background: '#DDF5E5' },
    { icon: 'fa-graduation-cap', title: 'Scholarships & fellowships', detail: 'Funding and study opportunities', color: '#7C4A0D', background: '#F8EDCD' },
    { icon: 'fa-earth-africa', title: 'Global opportunities', detail: 'Grants and professional growth', color: '#1E4B68', background: '#DEECF6' },
  ]
  return (
    <div className="hidden lg:flex items-center justify-center relative" aria-hidden="true">
      {/* An illustrative phone, not a reproduction of the WhatsApp interface. */}
      <div className="relative w-[268px] xl:w-[302px] rounded-[36px] p-[8px] border border-white/25" style={{ background: '#232A2A', boxShadow: '0 18px 45px rgba(0,0,0,.24)' }}>
        <div className="rounded-[29px] overflow-hidden" style={{ background: '#F3F6F2', color: '#1C3028' }}>
          <div className="pt-3 pb-4 px-4" style={{ background: '#176249', color: '#FFFFFF' }}>
            <div className="w-14 h-1.5 mx-auto mb-4 rounded-full" style={{ background: '#0F4938' }} />
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white shrink-0 bg-cover bg-center" style={{ backgroundImage: 'url("/toolkit/foc-watermark.png")' }} />
              <div className="min-w-0">
                <div className="text-sm font-semibold">FindOneCampus</div>
                <div className="text-[10px] text-white/80">WhatsApp channel</div>
              </div>
              <i className="fab fa-whatsapp text-xl ml-auto" />
            </div>
          </div>
          <div className="p-4">
            <p className="text-[10px] font-medium tracking-wide mb-3 uppercase" style={{ color: '#53665B' }}>What we share</p>
            <div className="space-y-2.5">
              {categories.map(item => (
                <div key={item.title} className="rounded-lg p-2.5 flex items-center gap-2.5" style={{ background: '#FFFFFF' }}>
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: item.background, color: item.color }}>
                    <i className={`fas ${item.icon} text-sm`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] leading-snug font-semibold" style={{ color: '#1C3028' }}>{item.title}</p>
                    <p className="text-[9px] leading-snug mt-0.5" style={{ color: '#596A60' }}>{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-lg text-center py-2.5 text-xs font-semibold" style={{ background: '#176249', color: '#FFFFFF' }}>Follow our channel</div>
          </div>
          <div className="w-20 h-1 rounded-full mx-auto mb-3" style={{ background: '#C2CCC5' }} />
        </div>
      </div>
    </div>
  )
}

export default async function Home() {
  // 1. Run database queries concurrently
  const [providersRes, newsRes, coursesRes, booksRes] = await Promise.all([
    supabase.from('providers').select('*').eq('is_approved', true),
    supabase.from('news_updates').select('*').order('created_at', { ascending: false }).limit(3),
    supabase.from('courses').select('id,title,instructor,description,price,difficulty,duration,lessons,image_url').order('created_at', { ascending: false }).order('id').limit(4),
    supabase.from('books').select('id,title,author,description,price,cover_config').order('created_at', { ascending: false }).order('id').limit(4)
  ])

  // 2. Extract data safely
  const allProviders = providersRes.data || []
  const latestNews = newsRes.data || []
  const latestCourses = (coursesRes.data ?? []) as unknown as Course[]
  const latestBooks = (booksRes.data ?? []) as unknown as Book[]
  const homepageTools = ['cv-builder', 'business-card', 'invoice-generator', 'letterhead']
    .map(slug => tools.find(tool => tool.slug === slug))
    .filter((tool): tool is (typeof tools)[number] => Boolean(tool))
  const homepageGuides = ['learning-pathway', 'personal-branding', 'first-job-plan']
    .map(slug => guides.find(guide => guide.slug === slug))
    .filter((guide): guide is (typeof guides)[number] => Boolean(guide))

  // Verified providers first; Pro membership breaks ties, then random rotation per revalidation.
  const featuredProviders = allProviders
    .map((provider: any) => ({
      provider,
      score: (provider.verification_status === 'verified' ? 2 : 0) + (provider.membership === 'pro' ? 1 : 0),
      tieBreaker: Math.random(),
    }))
    .sort((a, b) => b.score - a.score || a.tieBreaker - b.tieBreaker)
    .slice(0, 6)
    .map(item => item.provider)

  // 4. Hardcoded FAQs for the homepage preview
  const faqs = [
    {
      question: "What is FindOneCampus?",
      answer: "FindOneCampus is a global platform connecting learners, professionals, and creators. We make it easy to find experts, books, courses, and opportunities in one place."
    },
    {
      question: "How do I become a provider?",
      answer: "You can become a provider by clicking the 'Become a provider' button and filling out the application. Once approved, you can start offering your services, courses, or resources."
    },
    {
      question: "Is FindOneCampus free to use?",
      answer: "Browsing, searching for providers, accessing public guides and building Toolkit previews are free. Some products, courses, services and designed document downloads require payment."
    },
    {
      question: "How does verification work?",
      answer: "A verified badge indicates that a provider has completed FindOneCampus verification. We encourage clients to review profiles and agree on service details directly before paying."
    }
  ]

  return (
    <>
      {/* HERO WITH FULL-COVER LOGO BACKGROUND WATERMARK */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none z-0 opacity-[0.07] select-none">
          <img 
            src="https://res.cloudinary.com/drnrbfltr/image/upload/v1782561824/5b840287-582b-4833-a671-b7701bc87206.png" 
            alt="" 
            className="w-full h-full object-cover" 
          />
        </div>
        <div className="relative z-10">
          <Hero />
        </div>
      </div>
      
      {/* SEARCH SECTION */}
      <section id="search" className="relative z-20 py-12 sm:py-16 lg:py-24" style={{ background: 'linear-gradient(180deg, var(--primary-soft), transparent), var(--bg)' }}>
        
        <HeaderIcon icon="fa-magnifying-glass" />
        <div className="relative max-w-5xl mx-auto px-6 lg:px-10 text-center z-10">
          <div className="section-label justify-center mb-6 inline-flex reveal">Start your search</div>
          <h2 className="serif mb-6 reveal reveal-delay-1" style={{ fontSize: 'clamp(40px, 6vw, 72px)', lineHeight: 1, letterSpacing: '-0.02em' }}>
            What are you looking for <span className="serif-italic gradient-text">today?</span>
          </h2>
          <p className="text-base sm:text-lg text-muted mb-8 sm:mb-12 max-w-2xl mx-auto reveal reveal-delay-2">
            Type a name, a skill, a book title, a course topic, a professional tool, or a question. The campus is listening.
          </p>
          <HomeSearch />
        </div>
      </section>

      {/* FEATURED PROVIDERS: 2x3 on Mobile | 3x2 on Desktop */}
      <section id="providers" className="py-16 lg:py-24 relative overflow-hidden" style={{ background: 'var(--bg)' }}>
        <HeaderIcon icon="fa-users" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 lg:mb-16 gap-6">
            <div>
              <div className="section-label mb-4 lg:mb-6 reveal">Meet the people</div>
              <h2 className="serif reveal reveal-delay-1" style={{ fontSize: 'clamp(34px, 6vw, 72px)', lineHeight: 1, letterSpacing: '-0.02em' }}>
                Featured <span className="serif-italic gradient-text">Providers</span>
              </h2>
            </div>
            <div className="hidden md:block self-start md:self-auto">
              <Link href="/providers" className="btn-secondary !py-3 !px-5 text-sm whitespace-nowrap reveal reveal-delay-2">
                View all <i className="fas fa-arrow-right text-xs"></i>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 lg:gap-6">
            {featuredProviders && featuredProviders.length > 0 ? (
              featuredProviders.map((provider: any) => (
                <ProviderCard key={provider.id} provider={provider} />
              ))
            ) : (
              <div className="col-span-full text-center py-20 text-muted">
                No approved providers yet. Be the first to join!
              </div>
            )}
          </div>

          <div className="mt-6 text-center md:hidden">
            <Link href="/providers" className="btn-secondary !py-3 !px-5 text-sm whitespace-nowrap reveal reveal-delay-2">
              View all <i className="fas fa-arrow-right text-xs"></i>
            </Link>
          </div>
        </div>
      </section>

      {/* LATEST COURSES — four real catalogue entries, not the entire catalogue */}
      <section id="courses" className="py-14 lg:py-20 relative overflow-hidden" style={{ background: 'var(--surface-muted)' }}>
        <PhotoBackdrop src={photography.learning} base="var(--surface-muted)" position="center 45%" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 lg:mb-12 gap-4">
            <div>
              <div className="section-label mb-4 reveal">Learn from doers</div>
              <h2 className="serif reveal reveal-delay-1" style={{ fontSize: 'clamp(34px, 6vw, 72px)', lineHeight: 1, letterSpacing: '-0.02em' }}>
                Latest <span className="serif-italic gradient-text">Courses.</span>
              </h2>
            </div>
            <div className="hidden md:block"><Link href="/courses" className="btn-secondary !py-3 !px-5 text-sm whitespace-nowrap">
              View all courses <i className="fas fa-arrow-right text-xs" aria-hidden="true" />
            </Link></div>
          </div>

          {latestCourses.length > 0 ? (
            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {latestCourses.map(course => (
                <Link key={course.id} href={`/courses/${course.id}`} className="premium-card group flex flex-col min-w-0 h-full p-3 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <i className="fas fa-graduation-cap" aria-hidden="true" />
                    </span>
                    {course.difficulty && <span className="text-[10px] sm:text-xs font-medium text-muted">{course.difficulty}</span>}
                  </div>
                  {course.image_url && (
                    <div className="bg-paper rounded-lg overflow-hidden mb-3 aspect-[4/3] flex items-center justify-center p-2">

                      <img
                        src={course.image_url}
                        alt={course.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />

                    </div>
                  )}

                  <h3 className="font-semibold text-base sm:text-lg leading-snug group-hover:text-primary transition break-words">{course.title}</h3>
                  {course.instructor && <p className="text-xs text-muted mt-1.5 break-words">{course.instructor}</p>}
                  {course.description && <p className="text-xs sm:text-sm text-muted leading-relaxed line-clamp-2 mt-3">{course.description}</p>}
                  <div className="mt-auto pt-4">
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] sm:text-xs text-muted mb-3">
                      {course.duration && <span><i className="fas fa-clock mr-1" aria-hidden="true" />{course.duration}</span>}
                      {course.lessons != null && <span>{course.lessons} lessons</span>}
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-black/10 pt-3">
                      <span className="font-semibold text-primary text-sm break-words">{displayPrice(course.price)}</span>
                      <i className="fas fa-arrow-right text-primary text-xs shrink-0" aria-hidden="true" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted py-10">{coursesRes.error ? 'Courses are temporarily unavailable.' : 'No courses available yet.'}</p>
          )}

          <div className="mt-6 text-center md:hidden">
            <Link href="/courses" className="btn-secondary !py-3 !px-5 text-sm">View all courses <i className="fas fa-arrow-right text-xs" aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      {/* LATEST BOOKS — use the existing bookstore cover component */}
      <section id="books" className="py-14 lg:py-20 relative overflow-hidden" style={{ background: 'var(--surface)' }}>
        <HeaderIcon icon="fa-book-open" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 lg:mb-12 gap-4">
            <div>
              <div className="section-label mb-4 reveal">The bookstore</div>
              <h2 className="serif reveal reveal-delay-1" style={{ fontSize: 'clamp(34px, 6vw, 72px)', lineHeight: 1, letterSpacing: '-0.02em' }}>
                Latest <span className="serif-italic gradient-text">Books.</span>
              </h2>
            </div>
            <div className="hidden md:block"><Link href="/books" className="btn-secondary !py-3 !px-5 text-sm whitespace-nowrap">
              View all books <i className="fas fa-arrow-right text-xs" aria-hidden="true" />
            </Link></div>
          </div>

          {latestBooks.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {latestBooks.map(book => (
                <Link key={book.id} href={`/books/${book.id}`} className="premium-card p-2.5 sm:p-4 flex flex-col h-full min-w-0 group">
                  <BookCover book={book} />
                  <div className="flex flex-col flex-1 px-1 pt-3 sm:pt-4">
                    <h3 className="font-semibold text-sm sm:text-lg leading-snug group-hover:text-primary transition break-words">{book.title}</h3>
                    {book.author && <p className="text-xs sm:text-sm text-muted mt-1 break-words">{book.author}</p>}
                    <div className="flex items-center justify-between gap-2 mt-auto pt-4">
                      <span className="font-semibold text-primary text-sm break-words">{displayPrice(book.price)}</span>
                      <i className="fas fa-arrow-right text-xs text-primary shrink-0" aria-hidden="true" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted py-10">{booksRes.error ? 'Books are temporarily unavailable.' : 'No books available yet.'}</p>
          )}

          <div className="mt-6 text-center md:hidden">
            <Link href="/books" className="btn-secondary !py-3 !px-5 text-sm">View all books <i className="fas fa-arrow-right text-xs" aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      {/* CAMPUS TOOLKIT — four shortcuts into the existing toolkit */}
      <section id="toolkit" className="py-14 lg:py-20 relative overflow-hidden" style={{ background: '#49191E' }}>
        <HeaderIcon icon="fa-file-lines" color="#FFFFFF" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 lg:mb-12 gap-4">
            <div>
              <div className="section-label mb-4 reveal" style={{ color: '#F2CC7F' }}>Practical tools for work</div>
              <h2 className="serif reveal reveal-delay-1" style={{ fontSize: 'clamp(34px, 6vw, 72px)', lineHeight: 1, letterSpacing: '-0.02em', color: '#FFFFFF' }}>
                Campus <span className="serif-italic" style={{ color: '#F2CC7F' }}>Toolkit.</span>
              </h2>
              <p className="text-sm sm:text-base mt-3 max-w-xl" style={{ color: '#F0DFDE' }}>Build and preview professional documents without registration. Pay only when you choose a designed download.</p>
            </div>
            <div className="hidden md:block"><Link href="/toolkit" className="btn-secondary !py-3 !px-5 text-sm whitespace-nowrap">
              Explore all tools <i className="fas fa-arrow-right text-xs" aria-hidden="true" />
            </Link></div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {homepageTools.map(tool => (
              <Link key={tool.slug} href={`/toolkit/${tool.slug}`} className="premium-card min-w-0 group flex flex-col">
                <div className="aspect-[5/3] flex items-center justify-center overflow-hidden p-3 sm:p-4" style={{ background: '#EAE7E1' }}>
                  <img
                    src={`/toolkit/samples/${tool.slug}-${tool.slug === 'business-card' ? 'studio' : tool.slug === 'cv-builder' ? 'corporate' : 'executive'}.png`}
                    alt={`${tool.title} template example`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="p-3 sm:p-5 flex flex-col flex-1">
                  <h3 className="font-semibold text-sm sm:text-lg leading-snug group-hover:text-primary transition break-words">{tool.title}</h3>
                  <p className="text-xs sm:text-sm text-muted leading-relaxed mt-2 mb-4 line-clamp-3">{tool.description}</p>
                  <span className="mt-auto text-primary text-xs sm:text-sm font-medium inline-flex items-center gap-2">Open tool <i className="fas fa-arrow-right text-xs" aria-hidden="true" /></span>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-6 text-center md:hidden">
            <Link href="/toolkit" className="btn-secondary !py-3 !px-5 text-sm">Explore all tools <i className="fas fa-arrow-right text-xs" aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      {/* RESOURCE CENTRE — curated guides and links, not duplicate category tiles */}
      <section id="resources" className="py-14 lg:py-20 relative overflow-hidden" style={{ background: 'var(--surface)' }}>
        <PhotoBackdrop src={photography.career} base="var(--surface)" position="center 38%" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 lg:mb-12 gap-4">
            <div>
              <div className="section-label mb-4 reveal">Career and professional development</div>
              <h2 className="serif reveal reveal-delay-1" style={{ fontSize: 'clamp(34px, 6vw, 72px)', lineHeight: 1, letterSpacing: '-0.02em' }}>
                Resource <span className="serif-italic gradient-text">Centre.</span>
              </h2>
              <p className="text-sm sm:text-base text-muted mt-3 max-w-xl">Practical guidance on careers, qualifications, professional visibility and business development.</p>
            </div>
            <div className="hidden md:block"><Link href="/resources" className="btn-secondary !py-3 !px-5 text-sm whitespace-nowrap">
              View all guides <i className="fas fa-arrow-right text-xs" aria-hidden="true" />
            </Link></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {homepageGuides.map(guide => (
              <Link key={guide.slug} href={`/resources/guides/${guide.slug}`} className="premium-card p-5 sm:p-7 flex flex-col group">
                <span className="text-xs font-medium text-primary mb-3">{guide.category}</span>
                <h3 className="serif text-2xl sm:text-3xl leading-tight group-hover:text-primary transition mb-3">{guide.title}</h3>
                <p className="text-sm text-muted leading-relaxed mb-5">{guide.description}</p>
                <span className="mt-auto text-primary text-sm font-medium inline-flex items-center gap-2">Read guide <i className="fas fa-arrow-right text-xs" aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
          <div className="mt-6 text-center md:hidden">
            <Link href="/resources" className="btn-secondary !py-3 !px-5 text-sm">View all guides <i className="fas fa-arrow-right text-xs" aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      {/* ADVERTISING — compact interlude after resources, not a competing hero */}
      <aside aria-label="Advertise on FindOneCampus" className="py-6 sm:py-8" style={{ background: 'var(--surface)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="relative overflow-hidden rounded-2xl px-5 py-6 sm:px-8 sm:py-8 flex flex-col md:flex-row md:items-center justify-between gap-5" style={{ background: '#17191D', color: '#FFFFFF' }}>
            <HeaderIcon icon="fa-bullhorn" color="#FFFFFF" />
            <div className="relative">
              <span className="text-xs uppercase tracking-widest font-semibold block mb-2" style={{ color: '#F2CC7F' }}>Advertising</span>
              <h3 className="serif text-2xl sm:text-3xl mb-2" style={{ color: '#FFFFFF' }}>Reach a global audience</h3>
              <p className="text-sm sm:text-base" style={{ color: '#D0D1D5' }}>Advertise your business, course or product to learners and professionals on FindOneCampus.</p>
            </div>
            <a
              href="https://wa.me/2348149193063?text=I%20want%20to%20run%20an%20ad%20on%20FindOneCampus"
              target="_blank"
              rel="noopener noreferrer"
              className="relative self-start md:self-auto inline-flex justify-center items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 min-h-11"
              style={{ background: '#FFFFFF', color: '#17191D' }}
            >
              <i className="fab fa-whatsapp text-green-700" aria-hidden="true" /> Run an Ad
            </a>
          </div>
        </div>
      </aside>

      {/* NEWS & UPDATES */}
      <section id="news" className="py-16 lg:py-24 relative" style={{ background: 'var(--bg)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 lg:mb-12 gap-6">
            <div>
              <div className="section-label mb-6 reveal">Campus Bulletin</div>
              <h2 className="serif reveal reveal-delay-1" style={{ fontSize: 'clamp(40px, 6vw, 72px)', lineHeight: 1, letterSpacing: '-0.02em' }}>
                News &amp; <span className="serif-italic gradient-text">Updates.</span>
              </h2>
            </div>
            <div className="hidden md:block">
              <Link href="/news" className="btn-secondary !py-3 !px-5 text-sm whitespace-nowrap reveal reveal-delay-2">
                View all news <i className="fas fa-arrow-right text-xs"></i>
              </Link>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {latestNews.map((article: any, i: number) => (
              <Link href={`/news/${article.id}`} key={article.id} className={`premium-card overflow-hidden group reveal reveal-delay-${i+1} flex flex-col`}>
                <div className="aspect-video w-full overflow-hidden relative bg-black/5">
                  <img 
                    src={article.image_url || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&h=400&fit=crop'} 
                    alt={article.title} 
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 absolute inset-0"
                  />
                </div>
                <div className="p-4 sm:p-6 flex flex-col flex-grow">
                  <div className="flex items-center gap-2 text-xs text-muted mb-3">
                    <span>{new Date(article.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                    <span className="w-1 h-1 rounded-full bg-muted"></span>
                    <span>{article.author}</span>
                  </div>
                  <h3 className="serif text-2xl mb-2 leading-tight group-hover:text-primary transition">{article.title}</h3>
                  <p className="text-sm text-muted leading-relaxed line-clamp-2">{article.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
          
          {latestNews.length === 0 && (
            <div className="text-center py-20 text-muted">No news articles yet.</div>
          )}

          <div className="mt-6 text-center md:hidden">
            <Link href="/news" className="btn-secondary !py-3 !px-5 text-sm whitespace-nowrap reveal reveal-delay-2">
              View all news <i className="fas fa-arrow-right text-xs"></i>
            </Link>
          </div>
        </div>
      </section>

      {/* WHY FINDONECAMPUS */}
      <section id="why-findonecampus" className="py-16 lg:py-24 relative overflow-hidden" style={{ background: 'var(--surface-muted)' }}>

        <div className="relative max-w-7xl mx-auto px-6 lg:px-10 z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div>
              <div className="section-label mb-6 reveal">Our philosophy</div>
              <h2 className="serif mb-10 reveal reveal-delay-1" style={{ fontSize: 'clamp(40px, 6vw, 80px)', lineHeight: 0.95, letterSpacing: '-0.02em' }}>
                Why <span className="serif-italic gradient-text">FindOneCampus?</span>
              </h2>
              <div className="space-y-6 text-base sm:text-lg text-ink/75 leading-relaxed reveal reveal-delay-2">
                <p>The world is one giant campus.</p>
                <p>In classrooms, in markets, in studios, in offices, in homes — people are teaching each other, building with each other, and searching for what comes next.</p>
                <p>FindOneCampus exists to make that search simpler. To connect the learner with the teacher. The builder with the client. The reader with the book. The dreamer with the opportunity.</p>
                <p className="serif-italic text-2xl text-ink">We don&apos;t believe in walls. We believe in worlds.</p>
              </div>

              <div className="mt-12 grid sm:grid-cols-3 gap-6 reveal reveal-delay-3">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4">
                    <i className="fas fa-infinity"></i>
                  </div>
                  <h4 className="font-semibold mb-2">Learning never ends</h4>
                  <p className="text-sm text-muted leading-relaxed">The campus has no graduation date.</p>
                </div>
                <div>
                  <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center text-accent mb-4">
                    <i className="fas fa-arrows-left-right"></i>
                  </div>
                  <h4 className="font-semibold mb-2">Everyone teaches &amp; learns</h4>
                  <p className="text-sm text-muted leading-relaxed">We all have something to offer.</p>
                </div>
                <div>
                  <div className="w-10 h-10 rounded-xl bg-ink/10 flex items-center justify-center text-ink mb-4">
                    <i className="fas fa-link"></i>
                  </div>
                  <h4 className="font-semibold mb-2">Connection is the curriculum</h4>
                  <p className="text-sm text-muted leading-relaxed">Growth happens through people.</p>
                </div>
              </div>
            </div>
            
            <div className="relative reveal reveal-delay-2">
              <Globe />
            </div>
          </div>
        </div>
      </section>

      {/* COMMUNITY — an editorial photo and a desktop-only phone illustration */}
      <section id="community" className="relative overflow-hidden py-12 sm:py-16 lg:py-24" style={{ background: '#142C25', color: '#FFFFFF' }}>
        <PhotoBackdrop src={photography.community} base="#142C25" position="center 42%" />
        {/* Dark tint preserves contrast even if the photo is unusually bright. */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'rgba(11, 36, 27, .22)' }} aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid lg:grid-cols-[1.2fr_.8fr] gap-10 xl:gap-16 items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 mb-5 sm:mb-7 text-sm font-medium" style={{ color: '#B6F1CD' }}>
                <i className="fab fa-whatsapp text-lg" aria-hidden="true" />
                <span>Join the community</span>
              </div>
              <h2 className="serif mb-5 sm:mb-7 reveal" style={{ fontSize: 'clamp(32px, 5.3vw, 76px)', lineHeight: 1.02, letterSpacing: '-0.02em', color: '#FFFFFF' }}>
                Opportunities don&apos;t live on websites.{' '}
                <span className="serif-italic block mt-1" style={{ color: '#AEEAC2' }}>They live in conversations.</span>
              </h2>
              <p className="text-sm sm:text-lg leading-relaxed max-w-xl mb-6 sm:mb-8" style={{ color: '#D7E8DE' }}>
                We share daily opportunities in our WhatsApp Community. Jobs, scholarships, fellowships, grants, and internships — straight to your phone.
              </p>
              <a
                href="https://whatsapp.com/channel/0029Vb75uej0wajzyNM1hN2k"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-11 max-w-full px-4 py-2.5 sm:px-5 sm:py-3 rounded-lg text-sm font-semibold transition-colors hover:opacity-90"
                style={{ background: '#D8F5E2', color: '#145B35' }}
              >
                <i className="fab fa-whatsapp text-lg shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Join WhatsApp channel</span>
                <span className="hidden sm:inline">Join FindOneCampus on WhatsApp</span>
                <i className="fas fa-arrow-right text-xs shrink-0" aria-hidden="true" />
              </a>
            </div>
            <OpportunityPhone />
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="py-16 lg:py-24 relative overflow-hidden" style={{ background: 'var(--surface)' }}>
        <HeaderIcon icon="fa-comments" />

        <div className="relative max-w-4xl mx-auto px-6 lg:px-10 z-10">
          <div className="text-center mb-10 lg:mb-16">
            <div className="section-label justify-center mb-6 inline-flex reveal">Questions, answered</div>
            <h2 className="serif mb-6 reveal reveal-delay-1" style={{ fontSize: 'clamp(40px, 6vw, 72px)', lineHeight: 1, letterSpacing: '-0.02em' }}>
              Frequently <span className="serif-italic gradient-text">Asked.</span>
            </h2>
            <p className="text-lg text-muted max-w-2xl mx-auto reveal reveal-delay-2">
              Everything you might want to know about FindOneCampus — and if it&apos;s not here, the community has you covered.
            </p>
          </div>

          <div className="space-y-4 reveal reveal-delay-2">
            {faqs.map((faq, i: number) => (
              <details
                key={i}
                className={`group premium-card p-0 overflow-hidden reveal reveal-delay-${(i % 3) + 1}`}
              >
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none p-4 sm:p-6 lg:p-8 select-none">
                  <span className="serif text-xl lg:text-2xl pr-4">{faq.question}</span>
                  <span className="shrink-0 w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center transition-transform duration-300 group-open:rotate-45">
                    <i className="fas fa-plus text-sm"></i>
                  </span>
                </summary>
                <div className="px-6 lg:px-8 pb-6 lg:pb-8 -mt-2 text-muted leading-relaxed text-base sm:text-lg">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>

          <div className="text-center mt-12 reveal reveal-delay-3">
            <Link href="/faq" className="btn-secondary !py-3 !px-5 text-sm whitespace-nowrap">
              View more FAQs <i className="fas fa-arrow-right text-xs"></i>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA: Stacked on Mobile | Side-by-side on Desktop */}
      <section className="py-12 lg:py-20 relative" style={{ background: 'var(--surface-muted)' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="relative p-8 sm:p-12 lg:p-20 text-center rounded-[28px] border border-black/10  overflow-hidden shadow-sm reveal" style={{ background: 'linear-gradient(145deg, var(--primary-soft), transparent 60%), var(--bg)' }}>
            <div className="relative z-10">
              <h2 className="serif mb-6 sm:mb-8" style={{ fontSize: 'clamp(34px, 6vw, 80px)', lineHeight: 1, letterSpacing: '-0.02em' }}>
                Find what you&apos;re<br />
                <span className="serif-italic gradient-text">searching for.</span>
              </h2>
              <p className="text-base sm:text-lg text-muted max-w-xl mx-auto mb-8 sm:mb-10">
                Whether it&apos;s a person, a book, a course, an opportunity, or the perfect gadget — the campus is here, and the doors are open.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 mx-auto">
                <Link href="/shop" className="btn-primary !px-4 !py-2.5 !text-sm sm:!px-6 sm:!py-3 justify-center">
                  <span>Visit the Shop</span>
                  <i className="fas fa-arrow-right text-xs"></i>
                </Link>
                <Link href="/providers" className="btn-secondary !px-4 !py-2.5 !text-sm sm:!px-6 sm:!py-3 justify-center">
                  <span>Find a Professional</span>
                  <i className="fas fa-arrow-right text-xs"></i>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

// FOC_COURSE_COVER_V1
