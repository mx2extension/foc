import type { Metadata } from 'next'
import { cache } from 'react'
import { supabaseServer as supabase } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ArticleContent from './ArticleContent'

// Always retrieve fresh article data
export const dynamic = 'force-dynamic'
export const revalidate = 0
export const fetchCache = 'force-no-store'

type PageProps = {
  params: Promise<{ id: string }>
}

const SITE_URL = 'https://findoncampus.com'
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&h=630&fit=crop&fm=jpg&q=75'

function socialImage(value?: string | null) {
  try {
    const url = new URL(value?.trim() || FALLBACK_IMAGE)
    if (url.protocol !== 'https:') throw new Error('Invalid image URL')
    if (url.hostname === 'res.cloudinary.com' && /\/image\/upload\/v\d+\//.test(url.pathname)) {
      url.pathname = url.pathname.replace(
        '/image/upload/',
        '/image/upload/c_pad,w_1200,h_630,b_rgb:161616,q_auto:eco,f_jpg/'
      )
      return { url: url.toString(), secureUrl: url.toString(), width: 1200, height: 630, type: 'image/jpeg' }
    }
    if (url.toString() === FALLBACK_IMAGE) {
      return { url: FALLBACK_IMAGE, secureUrl: FALLBACK_IMAGE, width: 1200, height: 630, type: 'image/jpeg' }
    }
    return { url: url.toString(), secureUrl: url.toString() }
  } catch {
    return { url: FALLBACK_IMAGE, secureUrl: FALLBACK_IMAGE, width: 1200, height: 630, type: 'image/jpeg' }
  }
}

const getArticle = cache(async (id: string) => {
  return await supabase.from('news_updates').select('*').eq('id', id).maybeSingle()
})

// Generate dynamic metadata for WhatsApp,
// Twitter and Facebook link previews
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params

  const { data: article, error } = await getArticle(id)

  if (error) {
    console.error('Error fetching article metadata:', {
      message: error.message,
      details: error.details,
      code: error.code,
    })
  }

  if (error || !article) {
    return {
      title: 'Article Not Found',
    }
  }

  const articleUrl = `${SITE_URL}/news/${encodeURIComponent(article.id)}`
  const image = socialImage(article.image_url)
  const title = (article.title || 'FindOneCampus News').trim()
  const description = (article.excerpt || '').replace(/\s+/g, ' ').trim().slice(0, 250)

  return {
    title,
    description,
    alternates: { canonical: articleUrl },
    openGraph: {
      type: 'article',
      siteName: 'FindOneCampus',
      title,
      description,
      url: articleUrl,
      images: [{ ...image, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: image.url, alt: title }],
    },
  }
}

export default async function ArticlePage({
  params,
}: PageProps) {
  const { id } = await params

  const { data: article, error } = await getArticle(id)

  if (error) {
    console.error('Error fetching news article:', {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code,
    })

    throw new Error('Unable to retrieve news article.')
  }

  if (!article) {
    return notFound()
  }

  return <ArticleContent article={article} />
}
