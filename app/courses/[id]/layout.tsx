import type { Metadata } from 'next'
import { publicationMetadata } from '@/lib/publication-metadata'
export const dynamic = 'force-dynamic'
export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  return publicationMetadata('courses', (await params).id)
}
export default function PublicationLayout({ children }: { children: React.ReactNode }) { return <>{children}</> }
