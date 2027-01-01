'use client'
import Link from 'next/link'
export default function ErrorPage({reset}:{error:Error&{digest?:string};reset:()=>void}){return <main className="max-w-xl mx-auto px-6 py-24"><h1 className="serif text-4xl mb-4">Something went wrong.</h1><p className="text-muted text-sm mb-6">Try loading this page again. If the problem continues, contact our team.</p><div className="flex gap-3 flex-wrap"><button className="btn-primary" onClick={reset}>Try again</button><Link className="btn-secondary" href="/">Go home</Link></div></main>}
