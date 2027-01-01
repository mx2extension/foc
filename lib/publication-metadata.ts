import type { Metadata } from 'next'
import { supabase } from '@/lib/supabase/client'
import type { PublicationKind } from '@/lib/publication-catalogue'

const SITE_URL = 'https://findoncampus.com'

function getSharingImage(image?: string) {
  if (!image) return undefined

  try {
    const url = new URL(image.trim())

    if (url.protocol !== 'https:') {
      return undefined
    }

    // Optimize standard, public Cloudinary images
    // without modifying the original cover.
    if (
      url.hostname === 'res.cloudinary.com' &&
      /\/image\/upload\/v\d+\//.test(url.pathname)
    ) {
      url.pathname = url.pathname.replace(
        '/image/upload/',
        '/image/upload/c_pad,w_1200,h_630,b_rgb:161616,q_auto:eco,f_jpg/'
      )

      return {
        url: url.toString(),
        secureUrl: url.toString(),
        width: 1200,
        height: 630,
        type: 'image/jpeg',
      }
    }

    // Preserve other HTTPS image sources.
    return {
      url: url.toString(),
      secureUrl: url.toString(),
    }
  } catch {
    return undefined
  }
}

export async function publicationMetadata(
  kind: PublicationKind,
  id: string
): Promise<Metadata> {
  const titleFallback = kind === 'books' ? 'Books' : 'Courses'

  try {
    const { data, error } = await supabase
      .from(kind)
      .select(
        kind === 'books'
          ? 'title,description,cover_config'
          : 'title,description,image_url'
      )
      .eq('id', id)
      .maybeSingle()

    if (error || !data) {
      return {
        title: titleFallback,
      }
    }

    const row = data as unknown as {
      title: string
      description?: string
      cover_config?: {
        image_url?: string
      }
      image_url?: string
    }

    const title = row.title.trim()

    const description = (row.description || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 250)

    const originalImage =
      kind === 'books'
        ? row.cover_config?.image_url
        : row.image_url

    const sharingImage = getSharingImage(originalImage)

    const images = sharingImage
      ? [
          {
            ...sharingImage,
            alt: `Cover of ${title}`,
          },
        ]
      : undefined

    const url =
      `${SITE_URL}/${kind}/${encodeURIComponent(id)}`

    return {
      title,
      description,

      alternates: {
        canonical: url,
      },

      openGraph: {
        type: 'website',
        siteName: 'FindOneCampus',
        locale: 'en_US',
        title,
        description,
        url,
        images,
      },

      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: images?.map((image) => ({
          url: image.url,
          alt: image.alt,
        })),
      },
    }
  } catch {
    return {
      title: titleFallback,
    }
  }
}