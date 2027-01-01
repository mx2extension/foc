import type { Metadata } from 'next'
import Link from 'next/link'
import styles from './community.module.css'

export const metadata: Metadata = {
  title: 'Campus Community | FindOneCampus',
  description: 'Explore the communities, initiatives and platforms connected to FindOneCampus. Find opportunities, collaborate with creatives and connect with organisations building a more inclusive future.',
  alternates: { canonical: 'https://findoncampus.com/community' },
}

const channels = {
  campus: 'https://whatsapp.com/channel/0029Vb75uej0wajzyNM1hN2k',
  eli7: 'https://whatsapp.com/channel/0029VbDGtzWDDmFQNWowPJ0l',
  bdi: 'https://whatsapp.com/channel/0029Vb8adqE3AzNK07hD0X3q',
  creatives: 'https://chat.whatsapp.com/GhyszqH4fqS6aD1iZqYiNm',
  used: 'https://whatsapp.com/channel/0029VbAvYdq89inqcjfuGP23',
}

const pathways = [
  { title: 'Find professionals', href: '/providers', icon: 'fa-users', detail: 'Find people with the skills you need.' },
  { title: 'Become a provider', href: '/become-a-provider', icon: 'fa-user-plus', detail: 'Make your skills and services discoverable.' },
  { title: 'Campus Toolkit', href: '/toolkit', icon: 'fa-toolbox', detail: 'Create professional documents and useful materials.' },
  { title: 'Books & courses', href: '/books', icon: 'fa-book-open', detail: 'Learn, develop and discover practical knowledge.', secondary: { title: 'Browse courses', href: '/courses' } },
  { title: 'Resource Center', href: '/resources', icon: 'fa-folder-open', detail: 'Discover guidance and resources for your next step.' },
  { title: 'Campus Shop', href: '/shop', icon: 'fa-bag-shopping', detail: 'Explore the international shopping section.' },
  { title: 'Social Growth', href: '/social-growth', icon: 'fa-rocket', detail: 'Build your visibility and digital presence.' },
  { title: 'News & updates', href: '/news', icon: 'fa-newspaper', detail: 'Follow the latest developments across the campus.' },
  { title: 'Advertise with us', href: '/advertise', icon: 'fa-bullhorn', detail: 'Reach learners, professionals and consumers.' },
]

type NetworkLink = { title: string; href: string; icon: string }
type Initiative = {
  id: string
  name: string
  field: string
  icon: string
  tone: 'red' | 'forest' | 'gold' | 'violet' | 'blue'
  statement: string
  description: string
  links: NetworkLink[]
}

const initiatives: Initiative[] = [
  {
    id: 'findonecampus',
    name: 'FindOneCampus',
    field: 'Knowledge, careers & opportunity',
    icon: 'fa-graduation-cap',
    tone: 'red',
    statement: 'Make knowledge and opportunity easier to find.',
    description: 'The campus connects professionals, learners, entrepreneurs and customers. Our official channel brings jobs, internships, scholarships, fellowships and other opportunities directly to your phone.',
    links: [
      { title: 'Follow our WhatsApp channel', href: channels.campus, icon: 'fa-whatsapp' },
      { title: 'Explore the campus', href: '/', icon: 'fa-arrow-up-right-from-square' },
    ],
  },
  {
    id: 'eli7',
    name: 'ELI7 Foundation',
    field: 'Humanitarianism & inclusion',
    icon: 'fa-heart',
    tone: 'forest',
    statement: 'Extend love. Make inclusion real.',
    description: 'Extend Love Initiative Humanitarian Foundation works to advance dignity, education, inclusion and economic opportunity for women, girls, persons with disabilities and underserved communities. Connect with its work, programmes and ways to support.',
    links: [
      { title: 'Follow ELI7 on WhatsApp', href: channels.eli7, icon: 'fa-whatsapp' },
      { title: 'Visit the foundation', href: 'https://eli7foundation.org', icon: 'fa-arrow-up-right-from-square' },
      { title: 'Support its work', href: 'https://eli7foundation.org/donate', icon: 'fa-heart' },
    ],
  },
  {
    id: 'bdi',
    name: 'Bauchi State Development Initiative',
    field: 'Development & investment',
    icon: 'fa-city',
    tone: 'gold',
    statement: 'Build locally. Think beyond borders.',
    description: 'BDI connects people and organisations around the development of Bauchi State. Explore its focus on investments, strategic partnerships, infrastructure, learning about events in Bauchi and job opportunities for economic growth and sustainable development.',
    links: [
      { title: 'Follow BDI on WhatsApp', href: channels.bdi, icon: 'fa-whatsapp' },
      { title: 'Visit BDI', href: 'https://mx2bdi.com', icon: 'fa-arrow-up-right-from-square' },
    ],
  },
  {
    id: 'theepatriques',
    name: 'TheePatriques',
    field: 'Creativity & collaboration',
    icon: 'fa-palette',
    tone: 'violet',
    statement: 'Create together. Grow together.',
    description: 'A community for creatives to connect, exchange ideas, build relationships and discover opportunities to collaborate. Whether you work in design, photography, media, technology or another creative field, there is room to contribute.',
    links: [
      { title: 'Join the creative community', href: channels.creatives, icon: 'fa-whatsapp' },
    ],
  },
  {
    id: 'used-useful',
    name: 'Used & Useful',
    field: 'Circular commerce',
    icon: 'fa-recycle',
    tone: 'blue',
    statement: 'Give useful things a second life.',
    description: 'A community marketplace connecting people who have pre-owned items to sell with people looking to buy them. Discover opportunities to make commerce more accessible and reduce unnecessary waste.',
    links: [
      { title: 'Follow Used & Useful', href: channels.used, icon: 'fa-whatsapp' },
    ],
  },
]

function Icon({ name }: { name: string }) {
  return <i className={`${name === 'fa-whatsapp' || name === 'fa-youtube' || name === 'fa-instagram' || name === 'fa-tiktok' || name === 'fa-linkedin' ? 'fab' : 'fas'} ${name}`} aria-hidden="true" />
}

function Action({ href, children, icon, className = '' }: { href: string; children: React.ReactNode; icon: string; className?: string }) {
  const external = /^https:\/\//.test(href)
  const content = <><Icon name={icon} /><span>{children}</span><Icon name="fa-arrow-up-right-from-square" /></>
  return external
    ? <a href={href} target="_blank" rel="noopener noreferrer" className={`${styles.action} ${className}`}>{content}</a>
    : <Link href={href} className={`${styles.action} ${className}`}>{content}</Link>
}

const mapNodes = [
  { id: 'findonecampus', name: 'FindOneCampus', icon: 'fa-graduation-cap', tone: 'red', position: 'north' },
  { id: 'bdi', name: 'BDI', icon: 'fa-city', tone: 'gold', position: 'east' },
  { id: 'theepatriques', name: 'TheePatriques', icon: 'fa-palette', tone: 'violet', position: 'southeast' },
  { id: 'used-useful', name: 'Used & Useful', icon: 'fa-recycle', tone: 'blue', position: 'southwest' },
  { id: 'eli7', name: 'ELI7 Foundation', icon: 'fa-heart', tone: 'forest', position: 'west' },
]

export default function CommunityPage() {
  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <section className={styles.hero} aria-labelledby="community-heading">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>The Campus Community</p>
            <h1 id="community-heading" className={`serif ${styles.title}`}>More than a<br className={styles.desktopBreak} /> platform.<br /><em>One connected world.</em></h1>
            <p className={styles.lead}>We are building an ecosystem where knowledge, creativity, enterprise, inclusion and development connect. Find your place in it.</p>
            <div className={styles.heroActions}>
              <a href="#our-network" className={styles.primaryButton}>Explore our network <Icon name="fa-arrow-down" /></a>
              <a href={channels.campus} target="_blank" rel="noopener noreferrer" className={styles.textLink}><Icon name="fa-whatsapp" /> Follow FindOneCampus</a>
            </div>
          </div>
          <div className={styles.map} aria-label="Explore connected communities">
            <div className={styles.orbitOuter} aria-hidden="true" />
            <div className={styles.orbitInner} aria-hidden="true" />
            <div className={styles.orbitSpin} aria-hidden="true"><span /></div>
            <div className={styles.hub} aria-hidden="true">
              <Icon name="fa-globe" />
              <span>One big<br />campus.</span>
            </div>
            {mapNodes.map(node => (
              <a key={node.id} href={`#${node.id}`} aria-label={`Explore ${node.name}`} className={`${styles.node} ${styles[node.position]} ${styles[node.tone]}`}>
                <span className={styles.nodeSymbol}><Icon name={node.icon} /></span>
                <span className={styles.nodeLabel}>{node.name}</span>
              </a>
            ))}
          </div>
        </section>

        <nav className={styles.jump} aria-label="Community page sections">
          <a href="#our-network">Our network <Icon name="fa-arrow-down" /></a>
          <a href="#community-video">Watch video <Icon name="fa-play" /></a>
          <a href="#campus-pathways">Campus pathways <Icon name="fa-arrow-down" /></a>
          <a href="#get-involved">Get involved <Icon name="fa-arrow-down" /></a>
        </nav>

        <section id="our-network" className={styles.network} aria-labelledby="network-heading">
          <div className={styles.sectionIntro}>
            <h2 id="network-heading" className={`serif ${styles.sectionTitle}`}>What we are <em>building.</em></h2>
            <p>Different communities. Different missions. A shared belief that people can build more when they can find one another.</p>
          </div>
          {initiatives.map(initiative => (
            <article id={initiative.id} key={initiative.id} className={`${styles.initiative} ${styles[initiative.tone]}`}>
              <div className={styles.identity}>
                <span className={styles.identityIcon}><Icon name={initiative.icon} /></span>
                <div>
                  <span className={styles.field}>{initiative.field}</span>
                  <h3 className="serif">{initiative.name}</h3>
                </div>
              </div>
              <div className={styles.initiativeContent}>
                <h4 className={`serif ${styles.statement}`}>{initiative.statement}</h4>
                <p>{initiative.description}</p>
                <div className={styles.links}>
                  {initiative.links.map(link => <Action key={link.href} href={link.href} icon={link.icon}>{link.title}</Action>)}
                </div>
                {initiative.id === 'findonecampus' && (
    <figure id="community-video" className="mt-6 scroll-mt-24">
      <figcaption className="font-semibold mb-3">
        Watch our community video
      </figcaption>

      <div className="relative w-full aspect-video min-h-[200px] bg-black overflow-hidden">
        <iframe
          className="absolute inset-0 w-full h-full"
          src="https://www.youtube-nocookie.com/embed/En46t6DIdmo"
          title="FindOneCampus community video"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          style={{ border: 0 }}
        />
      </div>
    </figure>
  )}

  {initiative.id === 'eli7' && (
                  <div className={styles.photoStrip} aria-label="ELI7 Foundation community work">
                    <img src="https://res.cloudinary.com/drnrbfltr/image/upload/c_fill,w_640,h_400,q_auto:eco,f_auto/v1795833725/c5f0e467-25e1-4f8f-b87a-5aee45850481.png" alt="ELI7 Foundation community programme" width={640} height={400} loading="lazy" decoding="async" />
                    <img src="https://res.cloudinary.com/drnrbfltr/image/upload/c_fill,w_640,h_400,q_auto:eco,f_auto/v1795688616/b98bd721-6a14-4c8f-96a7-f46d3e2cfdc6.png" alt="ELI7 Foundation community engagement" width={640} height={400} loading="lazy" decoding="async" />
                  </div>
                )}
              </div>
            </article>
          ))}
        </section>

        <section id="campus-pathways" className={styles.pathways} aria-labelledby="pathways-heading">
          <div className={styles.sectionIntro}>
            <h2 id="pathways-heading" className={`serif ${styles.sectionTitle}`}>Find your <em>next step.</em></h2>
            <p>Everything you need to connect with the people, knowledge and opportunities on FindOneCampus.</p>
          </div>
          <ul className={styles.pathList}>
            {pathways.map(item => (
              <li key={item.href}>
                <Link href={item.href} className={styles.pathLink}>
                  <span className={styles.pathIcon}><Icon name={item.icon} /></span>
                  <span className={styles.pathName}>{item.title}<small>{item.detail}</small></span>
                  <Icon name="fa-arrow-right" />
                </Link>
                {item.secondary && <Link href={item.secondary.href} className={styles.secondaryLink}>{item.secondary.title} <Icon name="fa-arrow-right" /></Link>}
              </li>
            ))}
          </ul>
        </section>

        <section id="get-involved" className={styles.invitation} aria-labelledby="involvement-heading">
          <div>
            <h2 id="involvement-heading" className={`serif ${styles.inviteTitle}`}>The future is something we <em>build together.</em></h2>
            <p>Have an idea, a skill, an initiative or a partnership in mind? Start a conversation with us.</p>
          </div>
          <div className={styles.inviteLinks}>
            <a href="https://wa.me/2348149193063?text=Hello%20FindOneCampus%2C%20I%20would%20like%20to%20get%20involved%20in%20the%20community." target="_blank" rel="noopener noreferrer" className={styles.lightButton}><Icon name="fa-whatsapp" /> Let&apos;s connect <Icon name="fa-arrow-up-right-from-square" /></a>
            <Link href="/contact" className={styles.lightLink}>Contact FindOneCampus <Icon name="fa-arrow-right" /></Link>
            <a href="#community-video" className={styles.lightLink}><Icon name="fa-youtube" /> Watch our community video <Icon name="fa-arrow-up" /></a>
          </div>
        </section>
        <footer className={styles.communitySocial}>
          <div><h2 className="serif">Stay connected.</h2><p>Follow and share the campus.</p></div>
          <div className={`${styles.socialLinks} !gap-1 sm:!gap-3`}>
            <a href="https://www.youtube.com/@findonecampus" target="_blank" rel="noopener noreferrer" aria-label="YouTube" title="YouTube" className="!text-2xl !w-11 justify-center"><Icon name="fa-youtube" /></a>
            <a href="https://instagram.com/findonecampus" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram" className="!text-2xl !w-11 justify-center"><Icon name="fa-instagram" /></a>
            <a href="https://tiktok.com/@findonecampus" target="_blank" rel="noopener noreferrer" aria-label="TikTok" title="TikTok" className="!text-2xl !w-11 justify-center"><Icon name="fa-tiktok" /></a>
            <a href="https://www.linkedin.com/company/findonecampus" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn" className="!text-2xl !w-11 justify-center"><Icon name="fa-linkedin" /></a>
            <a href="https://x.com/findonecampus" target="_blank" rel="noopener noreferrer" aria-label="X" title="X" className="!text-2xl !w-11 justify-center"><span aria-hidden="true">𝕏</span></a>
            <a href="https://wa.me/?text=Explore%20the%20FindOneCampus%20community%20https%3A%2F%2Ffindoncampus.com%2Fcommunity" target="_blank" rel="noopener noreferrer" aria-label="Share community" title="Share community" className="!text-2xl !w-11 justify-center"><Icon name="fa-whatsapp" /></a>
          </div>
        </footer>
      </div>
    </div>
  )
}
