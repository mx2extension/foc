import type { Metadata } from 'next'
import { supabase } from '@/lib/supabase/client'
import type { PublicationKind } from '@/lib/publication-catalogue'
export async function publicationMetadata(kind: PublicationKind, id: string): Promise<Metadata> {
  const titleFallback = kind === 'books' ? 'Books' : 'Courses'
  try {
    const { data, error } = await supabase.from(kind)
      .select(kind === 'books' ? 'title,description,cover_config' : 'title,description,image_url').eq('id', id).maybeSingle()
    if (error || !data) return { title: titleFallback }
    const row = data as unknown as { title: string; description?: string; cover_config?: {image_url?: string}; image_url?: string }
    const title = row.title.trim()
    const description = (row.description || '').trim().slice(0, 250)
    const image = kind === 'books' ? row.cover_config?.image_url : row.image_url
    const images = image && /^https:\/\//i.test(image) ? [{ url: image, alt: `Cover of ${title}` }] : undefined
    const url = `https://findoncampus.com/${kind}/${encodeURIComponent(id)}`
    return { title, description, alternates: { canonical: url }, openGraph: { type: 'website', siteName: 'FindOneCampus', title, description, url, images }, twitter: { card: 'summary_large_image', title, description, images: images?.map(x => x.url) } }
  } catch { return { title: titleFallback } }
}
