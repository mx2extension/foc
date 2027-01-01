import CampusPageAds from '@/components/CampusPageAds'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import {
  Inter,
  Instrument_Serif,
} from 'next/font/google'

import Script from 'next/script'

// @ts-ignore: Allow global CSS import in Next.js layout
import './globals.css'

import Navbar from '@/components/Navbar'
import ThemeToggle from '@/components/ThemeToggle'
import Footer from '@/components/Footer'
import ScrollReveal from '@/components/ScrollReveal'
import PageHeroNav from '@/components/PageHeroNav'
import SocialGrowthPanel from '@/components/SocialGrowthPanel'
import AgentChat from '@/components/AgentChat'
import FallbackPaymentModal from '@/components/FallbackPaymentModal'

// ======================================================
// GLOBAL FONT CONFIGURATION
// ======================================================

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  variable: '--font-instrument-serif',
  weight: ['400'],
  style: ['normal', 'italic'],
  display: 'swap',
  adjustFontFallback: false,
})

// ======================================================
// GLOBAL SITE CONFIGURATION
// ======================================================

const siteUrl = 'https://findoncampus.com'

const whatsappChannel =
  'https://www.whatsapp.com/channel/0029Vb75uej0wajzyNM1hN2k'

// ======================================================
// ORGANIZATION & WEBSITE STRUCTURED DATA
// ======================================================

const combinedSchema = {
  '@context': 'https://schema.org',

  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,

      name: 'FindOnCampus',
      alternateName: 'FindOneCampus',

      url: siteUrl,

      logo: 'https://res.cloudinary.com/drnrbfltr/image/upload/v1782561824/5b840287-5824-4833-a671-b7701bc87206.png',

      description:
        'FindOnCampus is the global digital marketplace where you can find trusted professionals, freelance service providers, online courses, and ebooks worldwide.',

      sameAs: [
        'https://www.instagram.com/findoncampus',
        'https://www.linkedin.com/company/findoncampus',
        'https://x.com/findoncampus',
        whatsappChannel,
      ],
    },

    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,

      url: siteUrl,
      name: 'FindOnCampus',

      publisher: {
        '@id': `${siteUrl}/#organization`,
      },

      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteUrl}/?s={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ],
}

// ======================================================
// GLOBAL METADATA
// ======================================================

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default:
      'FindOnCampus (FindOneCampus) — The World Is One Big Campus',

    template: '%s | FindOnCampus',
  },

  description:
    'FindOnCampus (also known as FindOneCampus) is the global digital marketplace where you can find trusted professionals, freelance service providers, online courses, and ebooks worldwide.',

  // Canonical and Open Graph page URLs are configured
  // individually in each public page.

  keywords: [
    'FindOnCampus',
    'FindOneCampus',
    'findoncampus.com',
    'findonecampus.com',
    'global professionals',
    'freelance directory',
    'digital marketplace',
    'online courses',
    'ebooks',
    'shop online',
    'social media growth',
    'hire professionals',
    'find service providers',
    'worldwide opportunities',
  ],

  robots: {
    index: true,
    follow: true,

    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  icons: {
    icon: [
      {
        url: '/favicon.png',
        type: 'image/png',
        sizes: '32x32',
      },
    ],

    shortcut: ['/favicon.png'],

    apple: [
      {
        url: '/favicon.png',
        type: 'image/png',
        sizes: '180x180',
      },
    ],
  },

  openGraph: {
    title:
      'FindOnCampus — The World Is One Big Campus',

    description:
      'The world is one giant campus where everyone is learning, building, creating, hiring, serving, teaching and growing.',

    siteName: 'FindOnCampus',

    images: [
      {
        url: '/foc_v3.png',
        width: 1200,
        height: 630,
        alt: 'FindOnCampus',
      },
    ],

    locale: 'en_US',
    type: 'website',
  },

  twitter: {
    card: 'summary_large_image',

    title:
      'FindOnCampus — The World Is One Big Campus',

    description:
      'The world is one giant campus where everyone is learning, building, creating, hiring, serving, teaching and growing.',

    images: ['/foc_v3.png'],
  },
}

// ======================================================
// GLOBAL PAYMENT DECLARATIONS
// ======================================================

declare global {
  interface Window {
    PaystackPop: any
    FlutterwaveCheckout: any
  }
}

// ======================================================
// GLOBAL DAY / NIGHT MODE
//
// Load the visitor's saved preference before rendering.
// Day mode remains the default.
// ======================================================

const themeScript = `
  (function () {
    try {
      const savedTheme = localStorage.getItem('foc-theme');

      document.documentElement.dataset.theme =
        savedTheme === 'dark' ? 'dark' : 'light';

    } catch (error) {
      document.documentElement.dataset.theme = 'light';
    }
  })();
`

// ======================================================
// ROOT LAYOUT
// ======================================================

export default function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${instrumentSerif.variable}`}
    >
      <head>
        {/* Initialize the saved theme */}

        <script
          dangerouslySetInnerHTML={{
            __html: themeScript,
          }}
        />

        {/* Global icon library */}

        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />

        {/* Organization and website structured data */}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(combinedSchema).replace(
              /</g,
              '\\u003c'
            ),
          }}
        />
      </head>

      <body className={inter.className}>
        {/* ============================================
            ACCESSIBILITY
        ============================================ */}

        <a
          href="#main-content"
          className="foc-skip-link"
        >
          Skip to main content
        </a>

        {/* ============================================
            GLOBAL PAYMENT INTEGRATIONS
        ============================================ */}

        <Script
          src="https://js.paystack.co/v1/inline.js"
          strategy="beforeInteractive"
        />

        <Script
          src="https://checkout.flutterwave.com/v3.js"
          strategy="beforeInteractive"
        />

        {/* ============================================
            GLOBAL SCROLL ANIMATIONS
        ============================================ */}

        <ScrollReveal />

        {/* ============================================
            MOBILE NAVIGATION ONLY

            Desktop intentionally has no conventional
            navigation header.
        ============================================ */}

        <div className="lg:hidden">
          <Navbar />
        </div>

        {/* ============================================
            MAIN WEBSITE CONTENT
        ============================================ */}

        <main
          id="main-content"
          tabIndex={-1}
          className="pt-[72px] lg:pt-0"
        >
          {/* ==========================================
              OFFICIAL WHATSAPP ANNOUNCEMENT
          ========================================== */}

          <aside
            className="foc-announcement"
            aria-label="Official WhatsApp channel"
          >
            <div className="foc-shell foc-announcement__inner">
              <span className="foc-announcement__label">
                <i
                  className="fab fa-whatsapp mr-2"
                  aria-hidden="true"
                />

                Official WhatsApp Channel
              </span>

              <span className="foc-announcement__topics">
                Jobs &amp; Internships · Tech World Updates ·
                Master&apos;s &amp; PhD Scholarships · Global
                Fellowships
              </span>

              <a
                href={whatsappChannel}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Join the official FindOnCampus WhatsApp channel (opens in a new tab)"
                className="foc-announcement__link"
              >
                Join channel

                <i
                  className="fas fa-external-link-alt"
                  aria-hidden="true"
                />
              </a>

              {/* ======================================
                  DESKTOP DAY / NIGHT SWITCH
              ====================================== */}

              <div className="hidden lg:block">
                <ThemeToggle onDarkSurface />
              </div>
            </div>
          </aside>

          {/* ==========================================
              INTERNAL PAGE NAVIGATION

              Hidden on homepage because the homepage
              has its own hero navigation.
          ========================================== */}

          <PageHeroNav />

          {/* ==========================================
              DYNAMIC PAGE CONTENT
          ========================================== */}

          <CampusPageAds />
          {children}
        </main>

        {/* ============================================
            GLOBAL FOOTER
        ============================================ */}

        <Footer />

        {/* ============================================
            GLOBAL INTERACTIVE COMPONENTS
        ============================================ */}

        <SocialGrowthPanel />

        <AgentChat />

        <FallbackPaymentModal />
      </body>
    </html>
  )
}