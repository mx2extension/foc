import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTool, tools } from '@/lib/campus-toolkit'
import ToolkitWorkspace from '@/components/toolkit/ToolkitWorkspace'
export function generateStaticParams(){return tools.map(t=>({slug:t.slug}))}
export function generateMetadata({params}:{params:{slug:string}}):Metadata{const t=getTool(params.slug);return t?{title:t.title,description:t.description}:{title:'Tool not found'}}
export default function ToolPage({params}:{params:{slug:string}}){const tool=getTool(params.slug);if(!tool)notFound();return <ToolkitWorkspace key={tool.slug} tool={tool}/>}
