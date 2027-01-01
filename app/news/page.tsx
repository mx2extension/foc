import { supabaseServer as supabase } from '@/lib/supabase/server'
import Link from 'next/link'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const fetchCache = 'force-no-store'

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1000&h=600&fit=crop'

type Article = {
  id: string
  title: string
  excerpt: string | null
  image_url: string | null
  author: string | null
  created_at: string
}

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function ArticleMeta({ article }: { article: Article }) {
  return (
    <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-[11px] sm:text-xs text-muted">
      <span>{formatDate(article.created_at)}</span>

      <span className="w-1 h-1 rounded-full bg-primary" />

      <span>{article.author || 'FindOneCampus'}</span>
    </div>
  )
}

/* =========================================================
   LEAD STORY
========================================================= */

function LeadStory({ article }: { article: Article }) {
  return (
    <Link
      href={`/news/${article.id}`}
      prefetch={false}
      className="group block min-w-0"
    >
      <div className="relative aspect-[16/10] sm:aspect-video rounded-xl overflow-hidden bg-paper mb-5 sm:mb-7">
        <img
          src={article.image_url || FALLBACK_IMAGE}
          alt={article.title}
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        <span className="absolute top-4 left-4 bg-primary text-white px-3 py-2 rounded-md text-[10px] uppercase tracking-wider font-semibold">
          Featured story
        </span>
      </div>

      <ArticleMeta article={article} />

      <h2
        className="serif mt-4 mb-4 group-hover:text-primary transition-colors"
        style={{
          fontSize: 'clamp(30px, 4.5vw, 58px)',
          lineHeight: 1.08,
          letterSpacing: '-0.025em',
        }}
      >
        {article.title}
      </h2>

      {article.excerpt && (
        <p className="text-sm sm:text-base lg:text-lg text-muted leading-relaxed line-clamp-3 max-w-3xl mb-5">
          {article.excerpt}
        </p>
      )}

      <span className="inline-flex items-center gap-3 text-primary text-sm font-semibold">
        Read full story

        <i
          className="fas fa-arrow-right text-xs transition-transform group-hover:translate-x-1"
          aria-hidden="true"
        />
      </span>
    </Link>
  )
}

/* =========================================================
   RECENT UPDATE — COMPACT EDITORIAL ROW
========================================================= */

function RecentUpdate({ article }: { article: Article }) {
  return (
    <Link
      href={`/news/${article.id}`}
      prefetch={false}
      className="group flex items-start gap-4 py-5 border-b border-current/10 last:border-b-0 min-w-0"
    >
      <div className="relative w-24 sm:w-28 lg:w-24 xl:w-28 aspect-square rounded-lg overflow-hidden bg-paper shrink-0">
        <img
          src={article.image_url || FALLBACK_IMAGE}
          alt={article.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-[11px] text-muted mb-2">
          {formatDate(article.created_at)}
        </div>

        <h3 className="serif text-lg sm:text-xl leading-tight group-hover:text-primary transition-colors line-clamp-3">
          {article.title}
        </h3>

        <span className="inline-flex items-center gap-2 text-[11px] text-primary font-medium mt-3">
          Read story

          <i
            className="fas fa-arrow-right text-[9px]"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  )
}

/* =========================================================
   STANDARD EDITORIAL STORY
========================================================= */

function EditorialStory({ article }: { article: Article }) {
  return (
    <Link
      href={`/news/${article.id}`}
      prefetch={false}
      className="group grid grid-cols-[100px_minmax(0,1fr)] sm:flex sm:flex-col gap-4 sm:gap-0 min-w-0 pb-5 sm:pb-7 border-b border-current/10"
    >
      <div className="aspect-square sm:aspect-[16/10] rounded-lg overflow-hidden bg-paper sm:mb-5">
        <img
          src={article.image_url || FALLBACK_IMAGE}
          alt={article.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>

      <div className="min-w-0 flex flex-col flex-1">
        <ArticleMeta article={article} />

        <h3 className="serif text-lg sm:text-2xl lg:text-[27px] leading-tight my-2 sm:my-3 group-hover:text-primary transition-colors line-clamp-3">
          {article.title}
        </h3>

        {article.excerpt && (
          <p className="hidden sm:block text-sm text-muted leading-relaxed line-clamp-3 mb-5">
            {article.excerpt}
          </p>
        )}

        <span className="mt-auto inline-flex items-center gap-2 text-primary font-medium text-xs">
          Read article

          <i
            className="fas fa-arrow-right text-[10px] transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  )
}

/* =========================================================
   NEWS PAGE
========================================================= */

export default async function NewsPage() {
  const { data, error } = await supabase
    .from('news_updates')
    .select('id,title,excerpt,image_url,author,created_at')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching news articles:', {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code,
    })
  }

  const articles: Article[] = data || []

  const featuredArticle = articles[0]
  const recentUpdates = articles.slice(1, 4)
  const moreStories = articles.slice(4)

  return (
    <main className="relative pt-12 sm:pt-20 lg:pt-28 pb-20 lg:pb-32">
      <div className="max-w-7xl mx-auto px-5 sm:px-7 lg:px-10">

        {/* =================================================
            EDITORIAL MASTHEAD
        ================================================= */}

        <header className="mb-8 lg:mb-12">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-7 h-px bg-primary" />

            <span className="text-[10px] sm:text-xs tracking-[0.23em] uppercase font-semibold text-primary">
              The Campus Bulletin
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
            <h1
              className="serif"
              style={{
                fontSize: 'clamp(44px, 8.5vw, 104px)',
                lineHeight: 0.95,
                letterSpacing: '-0.04em',
              }}
            >
              News &amp;{' '}
              <span className="serif-italic gradient-text">
                Updates.
              </span>
            </h1>

            <p className="max-w-xs text-sm sm:text-base text-muted leading-relaxed">
              Follow the stories, developments and conversations
              shaping our global campus.
            </p>
          </div>

          <div className="mt-8 lg:mt-11 border-y border-current/10 py-3.5 flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2.5">
              <i
                className="fas fa-newspaper text-primary"
                aria-hidden="true"
              />

              <span className="text-xs font-semibold uppercase tracking-wider">
                Latest news
              </span>
            </div>

            {!error && articles.length > 0 && (
              <span className="text-xs text-muted">
                {articles.length}{' '}
                {articles.length === 1 ? 'published story' : 'published stories'}
              </span>
            )}
          </div>
        </header>

        {/* =================================================
            ERROR STATE
        ================================================= */}

        {error && (
          <div
            role="alert"
            className="premium-card p-8 sm:p-16 text-center"
          >
            <i
              className="fas fa-exclamation-circle text-primary text-3xl mb-5"
              aria-hidden="true"
            />

            <h2 className="serif text-3xl mb-3">
              Unable to load news
            </h2>

            <p className="text-sm text-muted mb-6">
              Please refresh the page and try again.
            </p>

            <a
              href="/news"
              className="btn-secondary inline-flex items-center gap-2"
            >
              <i className="fas fa-redo text-xs" aria-hidden="true" />
              Try again
            </a>
          </div>
        )}

        {/* =================================================
            EMPTY STATE
        ================================================= */}

        {!error && articles.length === 0 && (
          <div className="text-center py-16 lg:py-24">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-5">
              <i
                className="fas fa-newspaper text-2xl"
                aria-hidden="true"
              />
            </div>

            <h2 className="serif text-3xl mb-3">
              No stories yet
            </h2>

            <p className="text-sm text-muted">
              Check back for the latest campus announcements.
            </p>
          </div>
        )}

        {/* =================================================
            MAIN EDITORIAL SECTION
        ================================================= */}

        {!error && featuredArticle && (
          <section
            aria-label="Featured news and recent updates"
            className={
              recentUpdates.length > 0
                ? 'grid grid-cols-1 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] gap-10 lg:gap-12 items-start'
                : 'max-w-5xl'
            }
          >
            {/* FEATURED STORY */}

            <LeadStory article={featuredArticle} />

            {/* RECENT NEWS COLUMN */}

            {recentUpdates.length > 0 && (
              <aside className="min-w-0 lg:pl-8 lg:border-l lg:border-current/10">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-current/10">
                  <h2 className="serif text-2xl sm:text-3xl">
                    Recent updates
                  </h2>

                  <i
                    className="fas fa-clock text-primary text-sm"
                    aria-hidden="true"
                  />
                </div>

                <div>
                  {recentUpdates.map(article => (
                    <RecentUpdate
                      key={article.id}
                      article={article}
                    />
                  ))}
                </div>
              </aside>
            )}
          </section>
        )}

        {/* =================================================
            MORE STORIES
        ================================================= */}

        {!error && moreStories.length > 0 && (
          <section
            aria-labelledby="more-stories-heading"
            className="mt-14 lg:mt-24"
          >
            <div className="flex flex-wrap items-end justify-between gap-4 border-t-2 border-primary pt-5 mb-7 lg:mb-10">
              <h2
                id="more-stories-heading"
                className="serif text-3xl sm:text-4xl lg:text-5xl"
              >
                More{' '}
                <span className="serif-italic gradient-text">
                  stories.
                </span>
              </h2>

              <span className="text-xs text-muted">
                {moreStories.length}{' '}
                {moreStories.length === 1 ? 'article' : 'articles'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-6 lg:gap-y-10">
              {moreStories.map(article => (
                <EditorialStory
                  key={article.id}
                  article={article}
                />
              ))}
            </div>
          </section>
        )}

      </div>
    </main>
  )
}