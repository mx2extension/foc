'use client'

import { useState } from 'react'
import Link from 'next/link'

type Question = {
  q: string
  a: string
  href?: string
  label?: string
}

type Topic = {
  id: string
  title: string
  icon: string
  questions: Question[]
}

const topics: Topic[] = [
  {
    id: 'general',
    title: 'Getting started',
    icon: 'fa-circle-info',
    questions: [
      { q: 'What is FindOneCampus?', a: 'FindOneCampus is a global discovery platform connecting individuals, professionals, businesses and organisations with services, knowledge, useful tools and opportunities. Our belief is that the world is one big campus.', href: '/about', label: 'About FindOneCampus' },
      { q: 'Do I need an account?', a: 'No account is required to browse the directory, read guides, use the Campus Toolkit or purchase books and courses as a guest. Providers need an account to manage their own professional profiles.' },
      { q: 'Is FindOneCampus free?', a: 'Browsing, searching, reading public guides and building or previewing documents are free. Some digital downloads, books, courses and optional provider services are paid. Prices appear before checkout.' },
      { q: 'Can I use FindOneCampus outside Nigeria?', a: 'Yes. FindOneCampus is designed for a global audience. Provider availability, payment options, currencies and regional services may vary by country.' },
    ],
  },
  {
    id: 'providers',
    title: 'Providers & services',
    icon: 'fa-users',
    questions: [
      { q: 'How do I find a professional?', a: 'Search for a name, profession, skill or location, or browse the Providers directory. Use the available filters to narrow your results, then visit the profile and contact the provider directly.', href: '/providers', label: 'Browse providers' },
      { q: 'How do I become a provider?', a: 'Complete the provider registration form with your professional details, skills and contact information. Your listing is reviewed before approval. An approved profile can be discovered by people searching for your services.', href: '/become-a-provider', label: 'Become a provider' },
      { q: 'What is the difference between Pro and Verified?', a: 'Pro is an optional paid membership offering additional visibility and platform benefits. Verification involves a review of a provider’s identity or profile information. Payment covers the review, not automatic approval. A badge does not guarantee service quality.' },
      { q: 'Does FindOneCampus handle payments between clients and providers?', a: 'Clients and independent providers agree directly on scope, pricing, payment and delivery. Review qualifications, agree on written terms and verify payment details before committing to a service.' },
      { q: 'How can I report an inaccurate or suspicious provider profile?', a: 'Contact our support team with the profile link and relevant information. Avoid sharing sensitive financial details or private documents unless required through a secure process.', href: '/contact', label: 'Report a concern' },
    ],
  },
  {
    id: 'learning',
    title: 'Books & courses',
    icon: 'fa-book-open',
    questions: [
      { q: 'Can I browse or buy books without logging in?', a: 'Yes. Browse the bookstore, open a book’s details, add it to your cart and check out as a guest. Provide the information requested at checkout and complete payment for paid items.', href: '/books', label: 'Explore books' },
      { q: 'How do I download a purchased book?', a: 'Once payment is confirmed, use the download or access instructions on your order page. Keep the private order link and payment reference somewhere safe. Books are intended for download rather than a required online reading portal.' },
      { q: 'How do I purchase a course?', a: 'Visit the Courses page, review the description, instructor and available materials, then proceed to guest checkout. After payment is verified, use your private course access link and the instructions supplied with the order.', href: '/courses', label: 'Explore courses' },
      { q: 'What if I paid but cannot access my purchase?', a: 'Check the order status first using your private order link. Do not make a second payment for the same order. If the problem continues, contact support with your payment reference and the item you purchased.' },
    ],
  },
  {
    id: 'toolkit',
    title: 'Campus Toolkit',
    icon: 'fa-toolbox',
    questions: [
      { q: 'What is the Campus Toolkit?', a: 'A collection of career and business tools, including CVs, cover letters, invoices, business cards, letterheads, quotations, proposals, name and logo concepts, professional emails and interview preparation.', href: '/toolkit', label: 'Open Campus Toolkit' },
      { q: 'Can I create and preview a document before paying?', a: 'Yes. Fill in the form, choose a template and customise the available colours and appearance. Preview your work and the available download options before paying.' },
      { q: 'What is the difference between full-price and FOC-branded downloads?', a: 'Full-price downloads remove the FindOneCampus watermark and include eligible customer logos, photos or custom watermarks. The lower-priced FOC-branded option includes FindOneCampus branding and excludes customer-uploaded imagery. Available options and prices are shown before checkout.' },
      { q: 'Can I add my own logo, photograph or watermark?', a: 'Certain templates support organisation logos, profile photos or custom watermarks. These are included in eligible full-price downloads. Not every tool or template supports every image type.' },
      { q: 'Can I save my draft?', a: 'Where draft saving is enabled, your text draft can be kept in the current browser. Clearing browser data or changing devices can remove access to that draft. Keep a copy of finished documents and avoid saving sensitive information on shared devices.' },
      { q: 'What if my document payment succeeds but the download fails?', a: 'Keep your payment reference and your original document open. Use the retry or recovery option provided instead of paying a second time. Contact support if the download cannot be recovered.' },
    ],
  },
  {
    id: 'opportunities',
    title: 'Resources & opportunities',
    icon: 'fa-briefcase',
    questions: [
      { q: 'Where can I find jobs, internships and scholarships?', a: 'Our official WhatsApp Channel is the primary place for timely job openings, internships, scholarships, fellowships and other opportunities. The website is not a continuously updated job board.', href: '/community', label: 'Find the official channels' },
      { q: 'What is the Resource Center?', a: 'The Resource Center offers practical career, learning and business guides, alongside selected resources to support personal development, professional visibility and employability.', href: '/resources', label: 'Visit Resource Center' },
      { q: 'Does FindOneCampus guarantee a job or internship?', a: 'No. We help people discover opportunities and prepare for them. The employer, institution or opportunity provider makes its own selection decisions. Always confirm deadlines and eligibility at the original source.' },
    ],
  },
  {
    id: 'shop',
    title: 'Shopping',
    icon: 'fa-bag-shopping',
    questions: [
      { q: 'How will the AliExpress shop work?', a: 'Our planned affiliate storefront will let you discover eligible products and save them in a shopping list. The live catalogue will be available once the required AliExpress API access is activated.', href: '/shop', label: 'Visit the shop' },
      { q: 'Where will I pay for AliExpress products?', a: 'Once the affiliate shop is active, purchases will be completed directly on AliExpress, not through a FindOneCampus checkout. Confirm the final price, delivery cost and any import charges before buying. We may earn a commission on qualifying purchases.' },
      { q: 'Who handles delivery, tracking and returns?', a: 'For purchases made directly on AliExpress, use AliExpress and the seller’s order support and applicable policies. If you have an older order paid directly to FindOneCampus, contact us with your original order reference.' },
    ],
  },
  {
    id: 'support',
    title: 'Payments & support',
    icon: 'fa-headset',
    questions: [
      { q: 'How are FindOneCampus payments processed?', a: 'Use the payment options shown at the official checkout for the product or service. FindOneCampus uses supported payment gateways, including Flutterwave where enabled. Do not share your card PIN, password or one-time verification code with anyone.' },
      { q: 'Where can I find social media growth services?', a: 'FindOneCampus links to MX2ViralWorld for available social media growth services. Review the service description, conditions and pricing before placing an order. External platform rules and delivery conditions may apply.', href: '/social-growth', label: 'Social Growth' },
      { q: 'How do I ask about a refund?', a: 'Contact support with the order reference and a description of the issue. Refund eligibility depends on the product, the circumstances and applicable consumer rights. Purchases completed on AliExpress should be handled through AliExpress.', href: '/terms', label: 'Read our terms' },
      { q: 'How can I contact FindOneCampus?', a: 'Send a message through our contact page or email info5onecampus@gmail.com. For an order-related issue, include the relevant reference but never send passwords or card details.', href: '/contact', label: 'Contact support' },
    ],
  },
]

export default function FAQPage() {
  const [activeTopic, setActiveTopic] = useState('all')
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)

  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const filtered = topics
    .filter(topic => activeTopic === 'all' || topic.id === activeTopic)
    .map(topic => ({
      ...topic,
      questions: topic.questions
        .map((question, index) => ({ ...question, id: topic.id + '-' + index }))
        .filter(question => words.every(word =>
          (topic.title + ' ' + question.q + ' ' + question.a).toLowerCase().includes(word)
        )),
    }))
    .filter(topic => topic.questions.length > 0)

  function clearSearch() {
    setQuery('')
    setActiveTopic('all')
    setOpenId(null)
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-16 sm:pt-28 pb-24">
      <header className="max-w-3xl mb-8 sm:mb-12">
        <div className="section-label mb-4">Help center</div>
        <h1 className="serif text-[clamp(2.6rem,6vw,5rem)] leading-[0.98] tracking-tight">
          How can we <span className="serif-italic gradient-text">help?</span>
        </h1>
        <p className="text-muted mt-4 text-sm sm:text-base leading-relaxed">
          Find answers about using FindOneCampus, discovering professionals,
          buying digital products and making the most of the campus.
        </p>
        <div className="relative mt-6">
          <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={event => { setQuery(event.target.value); setOpenId(null); setActiveTopic('all') }}
            placeholder="Search frequently asked questions"
            aria-label="Search frequently asked questions"
            className="form-input w-full !pl-11 !pr-12 !py-3.5 text-sm sm:text-base"
          />
          {query && (
            <button type="button" onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-muted hover:text-primary">
              <i className="fas fa-times" aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      <div className="grid lg:grid-cols-[235px_minmax(0,1fr)] gap-6 lg:gap-10">
        <nav aria-label="FAQ topics" className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 self-start">
          {[{ id: 'all', title: 'All questions', icon: 'fa-list' }, ...topics].map(topic => (
            <button type="button" key={topic.id}
              onClick={() => { setActiveTopic(topic.id); setOpenId(null) }}
              aria-pressed={activeTopic === topic.id}
              className={`shrink-0 flex items-center gap-2.5 px-3.5 py-3 rounded-xl text-sm text-left whitespace-nowrap transition-colors border ${activeTopic === topic.id ? 'bg-primary text-white border-primary' : 'bg-[var(--surface)] text-ink border-[var(--border)] hover:text-primary'}`}>
              <i className={`fas ${topic.icon} w-5 text-center`} aria-hidden="true" />
              {topic.title}
            </button>
          ))}
        </nav>

        <div className="min-w-0">
          {query.trim() && <p className="text-muted text-sm mb-4" role="status">{filtered.reduce((sum, topic) => sum + topic.questions.length, 0)} matching questions</p>}
          {filtered.length === 0 ? (
            <div className="premium-card premium-static p-8 text-center">
              <p className="font-semibold">No matching questions</p>
              <p className="text-muted text-sm mt-2">Try a different search or browse every topic.</p>
              <button type="button" onClick={clearSearch} className="btn-secondary mt-4 !py-2.5 text-sm">Show all questions</button>
            </div>
          ) : filtered.map(topic => (
            <section key={topic.id} aria-labelledby={'topic-' + topic.id} className="mb-8 sm:mb-10">
              <h2 id={'topic-' + topic.id} className="serif text-2xl sm:text-3xl mb-3">{topic.title}</h2>
              <div className="rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--surface)] divide-y divide-[var(--border)]">
                {topic.questions.map(question => {
                  const open = openId === question.id
                  return (
                    <div key={question.id}>
                      <h3>
                        <button type="button"
                          id={'button-' + question.id}
                          aria-expanded={open}
                          aria-controls={'answer-' + question.id}
                          onClick={() => setOpenId(open ? null : question.id)}
                          className="w-full flex items-center justify-between gap-4 px-4 sm:px-6 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-ink hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-primary">
                          <span>{question.q}</span>
                          <i className={`fas ${open ? 'fa-minus' : 'fa-plus'} text-xs text-muted shrink-0`} aria-hidden="true" />
                        </button>
                      </h3>
                      <div id={'answer-' + question.id} aria-labelledby={'button-' + question.id}
                        hidden={!open} className="px-4 sm:px-6 pb-5 sm:pb-6 text-sm sm:text-base leading-relaxed text-muted">
                        <p>{question.a}</p>
                        {question.href && <Link href={question.href} className="mt-3 inline-flex items-center gap-2 text-primary font-medium text-sm hover:underline">{question.label}<i className="fas fa-arrow-right text-xs" aria-hidden="true" /></Link>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
          <section className="rounded-2xl border border-[var(--border)] bg-paper px-5 py-6 sm:p-8">
            <h2 className="serif text-2xl sm:text-3xl">Still need help?</h2>
            <p className="text-muted text-sm mt-2">Our team can help with provider enquiries, orders and platform support.</p>
            <div className="flex flex-wrap gap-3 mt-4">
              <Link href="/contact" className="btn-primary !py-2.5 !px-4 text-sm">Contact us</Link>
              <Link href="/community" className="btn-secondary !py-2.5 !px-4 text-sm">Official community</Link>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2 mt-5 text-xs text-muted">
              <Link href="/terms" className="hover:text-primary hover:underline">Terms &amp; Conditions</Link>
              <Link href="/privacy" className="hover:text-primary hover:underline">Privacy Policy</Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}
