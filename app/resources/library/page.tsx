import Link from 'next/link'
import LegacyResources from '@/components/toolkit/LegacyResources'
export default function LibraryPage(){return <><div className="max-w-7xl mx-auto px-6 pt-12"><Link href="/resources" className="campus-back"><i className="fas fa-arrow-left" aria-hidden="true"/> Resource Centre</Link></div><LegacyResources/></>}
