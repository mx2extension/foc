import type { Metadata } from 'next'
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

// Generate dynamic metadata for WhatsApp,
// Twitter and Facebook link previews
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params

  const { data: article, error } = await supabase
    .from('news_updates')
    .select('*')
    .eq('id', id)
    .maybeSingle()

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

  const articleUrl = `https://findoncampus.com/news/${article.id}`

  const articleImage =
    article.image_url ||
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&h=630&fit=crop'

  return {
    title: article.title,
    description: article.excerpt,

    openGraph: {
      title: article.title,
      description: article.excerpt,
      url: articleUrl,
      images: [
        {
          url: articleImage,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
      type: 'article',
    },

    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.excerpt,
      images: [articleImage],
    },
  }
}

export default async function ArticlePage({
  params,
}: PageProps) {
  const { id } = await params

  const { data: article, error } = await supabase
    .from('news_updates')
    .select('*')
    .eq('id', id)
    .maybeSingle()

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