import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { projects } from '@/lib/content'
import { ProjectView } from '@/components/project-view'
import { ContactFooter } from '@/components/sections/contact-footer'

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const p = projects.find((x) => x.slug === slug)
  if (!p) return {}
  return {
    title: p.name,
    description: p.description,
    openGraph: { images: [p.cover] },
  }
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const index = projects.findIndex((x) => x.slug === slug)
  if (index === -1) notFound()
  const next = projects[(index + 1) % projects.length]
  return (
    <>
      <ProjectView project={projects[index]} next={next} />
      <ContactFooter />
    </>
  )
}
