'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

export default function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const [copyVisible, setCopyVisible] = useState(false)
  
  // Typing animation states
  const [count, setCount] = useState(0)
  const part1 = "The World Is"
  const part2 = "ne Big" // The 'O' is replaced by the globe graphic below
  const part3 = " Campus."
  const totalLength = part1.length + part2.length + part3.length

  useEffect(() => {
    // Typing effect logic (90ms per character)
    if (count < totalLength) {
      const timer = setTimeout(() => setCount(c => c + 1), 90)
      return () => clearTimeout(timer)
    }
  }, [count, totalLength])

  // Reveal the supporting text only when visitors can actually see it.
  useEffect(() => {
    const copy = copyRef.current
    if (!copy) return

    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setCopyVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setCopyVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.05 }
    )

    observer.observe(copy)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    let particles: Array<{ x: number; y: number; vx: number; vy: number; r: number; color: string; opacity: number }> = []

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
      particles = []
      const count = Math.min(80, Math.floor((canvas.width * canvas.height) / 12000))
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          r: Math.random() * 1.8 + 0.4,
          color: Math.random() < 0.25 ? '193, 18, 31' : Math.random() < 0.4 ? '212, 160, 23' : '26, 26, 26',
          opacity: Math.random() * 0.3 + 0.08
        })
      }
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      // Connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 120) {
            ctx.strokeStyle = `rgba(193, 18, 31, ${(1 - dist / 120) * 0.06})`
            ctx.lineWidth = 0.5
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.stroke()
          }
        }
      }

      // Particles
      particles.forEach(p => {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0) p.x = canvas.width
        if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height
        if (p.y > canvas.height) p.y = 0
        
        ctx.fillStyle = `rgba(${p.color}, ${p.opacity})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      })

      animationId = requestAnimationFrame(draw)
    }

    resize()
    draw()
    window.addEventListener('resize', resize)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <>
      {/* Buzz and Glow animation styles */}
      <style jsx global>{`
        @keyframes buzz {
          0% { transform: rotate(0deg) scale(1); }
          15% { transform: rotate(-14deg) scale(1.08); }
          30% { transform: rotate(14deg) scale(1.08); }
          45% { transform: rotate(-10deg) scale(1.05); }
          60% { transform: rotate(10deg) scale(1.05); }
          75% { transform: rotate(-5deg) scale(1.02); }
          100% { transform: rotate(0deg) scale(1); }
        }
        .animate-buzz {
          animation: buzz 1.8s ease-in-out infinite;
        }
        @keyframes glow-pulse {
          0% { box-shadow: 0 0 5px 0 rgba(212, 160, 23, 0.4); }
          50% { box-shadow: 0 0 20px 5px rgba(212, 160, 23, 0.8); }
          100% { box-shadow: 0 0 5px 0 rgba(212, 160, 23, 0.4); }
        }
        .animate-glow-pulse {
          animation: glow-pulse 2s ease-in-out infinite;
        }

        /* A gentle entrance for the introductory text and every search line. */
        @keyframes foc-hero-fly-in {
          0% {
            opacity: 0;
            transform: translate3d(0, 16px, 0);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }

        .foc-hero-copy[data-copy-visible='false'] .foc-hero-fly-in {
          opacity: 0;
          transform: translate3d(0, 16px, 0);
        }

        .foc-hero-copy[data-copy-visible='true'] .foc-hero-fly-in {
          animation: foc-hero-fly-in 1050ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @media (prefers-reduced-motion: reduce) {
          .foc-hero-copy .foc-hero-fly-in {
            opacity: 1 !important;
            transform: none !important;
            animation: none !important;
          }
        }
      `}</style>

      <section className="relative flex flex-col justify-start pt-6 pb-12 sm:pt-10 sm:pb-16 lg:min-h-screen lg:justify-center lg:pt-32 lg:pb-20 overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full z-0 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-6 lg:px-10 w-full z-20 pointer-events-none">
          
          {/* Interactive Quick Nav Dock - Placed cleanly at the top on mobile, floating on desktop */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-8 z-50 pointer-events-auto bg-white/70 backdrop-blur-md p-2.5 rounded-2xl shadow-sm border border-black/5 lg:absolute lg:top-[2%] lg:right-[5%] lg:w-auto lg:grid-cols-3 lg:bg-transparent lg:backdrop-blur-none lg:p-0 lg:border-none lg:shadow-none">
            {[
              { href: '/providers', icon: 'fa-user-tie', label: 'Providers', bg: 'bg-primary text-white shadow-primary/30', external: false },
              { href: '/books', icon: 'fa-book-open', label: 'Books', bg: 'bg-amber-600 text-white shadow-amber-600/30', external: false },
              { href: '/courses', icon: 'fa-graduation-cap', label: 'Courses', bg: 'bg-emerald-600 text-white shadow-emerald-600/30', external: false },
              { href: '/toolkit', icon: 'fa-toolbox', label: 'Campus Toolkit', bg: 'bg-indigo-600 text-white shadow-indigo-600/30', external: false },
              { href: '/resources', icon: 'fa-folder-open', label: 'Resource Centre', bg: 'bg-slate-700 text-white shadow-slate-700/30', external: false },
              { href: '/community', label: 'Campus Community', icon: 'fa-people-group', bg: 'bg-teal-700 text-white shadow-teal-700/30', external: false },
              { href: '/news', icon: 'fa-newspaper', label: 'News & Updates', bg: 'bg-teal-600 text-white shadow-teal-600/30', external: false },
              { href: '/shop', icon: 'fa-bag-shopping', label: 'Shop', bg: 'bg-orange-600 text-white shadow-orange-600/30', external: false },
              { href: 'https://whatsapp.com/channel/0029Vb75uej0wajzyNM1hN2k', icon: 'fa-whatsapp', label: 'WhatsApp Channel', bg: 'bg-green-600 text-white shadow-green-600/30', external: true, buzz: true },
              { 
                href: 'https://x.com/findonecampus', 
                label: 'X (Twitter)', 
                bg: 'bg-neutral-900 text-white shadow-neutral-950/30', 
                external: true, 
                customSvg: (
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                )
              },
              { href: '/about', icon: 'fa-info-circle', label: 'About', bg: 'bg-purple-600 text-white shadow-purple-600/30', external: false },
              { href: '/contact', icon: 'fa-envelope', label: 'Contact', bg: 'bg-zinc-900 text-white shadow-zinc-950/30', external: false },
              { href: '/become-a-provider', icon: 'fa-user-plus', label: 'Become a Provider', bg: 'bg-blue-600 text-white shadow-blue-600/30', external: false },
              { href: '/provider-login', icon: 'fa-right-to-bracket', label: 'Provider Login', bg: 'bg-rose-600 text-white shadow-rose-600/30', external: false },
            ].map((item, index) => (
              <div key={index} className="relative group flex items-center justify-center min-w-0">
                {/* Sliding Tooltip Label on Hover (Desktop only) */}
                <span className="hidden lg:block absolute bottom-full mb-2 px-3 py-1 rounded-xl bg-ink text-white text-[11px] font-medium tracking-wide opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 pointer-events-none whitespace-nowrap shadow-xl z-50">
                  {item.label}
                </span>
                
                {/* Enlarged Colorful Animated Icon Button */}
                {item.external ? (
                  <a 
                    href={item.href} 
                    aria-label={item.label}
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={`w-full max-w-[40px] aspect-square lg:max-w-none lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl flex items-center justify-center text-xs lg:text-lg shadow-md lg:shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 ${item.bg} ${item.buzz ? 'animate-buzz' : ''}`}
                  >
                    {item.customSvg ? item.customSvg : <i className={`fab ${item.icon}`}></i>}
                  </a>
                ) : (
                  <Link 
                    href={item.href} 
                    aria-label={item.label}
                    className={`w-full max-w-[40px] aspect-square lg:max-w-none lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl flex items-center justify-center text-xs lg:text-lg shadow-md lg:shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 ${item.bg}`}
                  >
                    <i className={`fas ${item.icon}`}></i>
                  </Link>
                )}
              </div>
            ))}
          </div>

          <div className="reveal visible mb-8 flex items-center gap-3 pointer-events-auto">
            <span className="inline-flex items-center gap-2.5 text-xs tracking-[0.25em] uppercase text-primary font-medium">
              <span className="w-6 h-px bg-primary"></span>
              Welcome to the campus without walls
            </span>
          </div>

          {/* TYPING ANIMATION HEADLINE WITH RELIABLE SVG GLOBE */}
          <h1 className="serif reveal visible pointer-events-auto" style={{ fontSize: 'clamp(48px, 10vw, 132px)', lineHeight: 0.95, letterSpacing: '-0.02em' }}>
            {count <= part1.length ? (
              part1.slice(0, count)
            ) : (
              <>
                {part1}<br />
                <span className="serif-italic gradient-text inline-flex items-center" style={{ paddingBottom: '0.1em' }}>
                  {/* Inline SVG Globe replacing the FontAwesome icon for Android compatibility */}
                  <svg 
                    className="inline-block text-primary animate-spin mr-2 shrink-0" 
                    style={{ animationDuration: '8s', width: '0.8em', height: '0.8em' }} 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="2" y1="12" x2="22" y2="12"></line>
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                  </svg>
                  {count <= part1.length + part2.length ? (
                    part2.slice(0, count - part1.length)
                  ) : (
                    part2
                  )}
                </span>
                {count > part1.length + part2.length ? (
                  part3.slice(0, count - part1.length - part2.length)
                ) : null}
              </>
            )}
            {/* Blinking Cursor */}
            <span className="inline-block w-[4px] h-[0.7em] bg-primary ml-2 align-middle animate-pulse"></span>
          </h1>

          <div className="mt-14 grid lg:grid-cols-12 gap-10 items-end pointer-events-auto">
            <div
              ref={copyRef}
              data-copy-visible={copyVisible}
              className="lg:col-span-7 foc-hero-copy"
            >
              <p className="foc-hero-fly-in text-xl md:text-2xl text-ink/70 leading-relaxed mb-6 font-light" style={{ animationDelay: '0ms' }}>
                Every day, people search.
              </p>
              <div className="grid sm:grid-cols-2 gap-x-8 gap-y-2 text-base md:text-lg text-muted leading-relaxed">
                <p className="foc-hero-fly-in" style={{ animationDelay: '180ms' }}>Some search for <span className="text-ink">knowledge</span>.</p>
                <p className="foc-hero-fly-in" style={{ animationDelay: '360ms' }}>Some search for <span className="text-ink">trusted professionals</span>.</p>
                <p className="foc-hero-fly-in" style={{ animationDelay: '540ms' }}>Some search for <span className="text-ink">clients</span>.</p>
                <p className="foc-hero-fly-in" style={{ animationDelay: '720ms' }}>Some search for <span className="text-ink">books</span>.</p>
                <p className="foc-hero-fly-in" style={{ animationDelay: '900ms' }}>Some search for <span className="text-ink">courses</span>.</p>
                <p className="foc-hero-fly-in" style={{ animationDelay: '1080ms' }}>Some search for <span className="text-ink">better opportunities</span>.</p>
                <p className="foc-hero-fly-in" style={{ animationDelay: '1260ms' }}>Some search for <span className="text-ink">answers</span>.</p>
                <p className="foc-hero-fly-in" style={{ animationDelay: '1440ms' }}>Some search for <span className="text-ink">growth</span>.</p>
              </div>
              <p className="foc-hero-fly-in mt-8 text-lg text-ink/80 leading-relaxed max-w-2xl" style={{ animationDelay: '1620ms' }}>
                FindOneCampus exists because we believe the world itself is one giant campus where everyone is learning, building, creating, hiring, serving, teaching and growing.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
