'use client'

import { useState, type FormEvent } from 'react'

const WHATSAPP_NUMBER = '2348149193063'

const placements = [
  { icon: 'fa-house', title: 'Homepage' },
  { icon: 'fa-users', title: 'Provider Directory' },
  { icon: 'fa-book-open', title: 'Books & Courses' },
  { icon: 'fa-toolbox', title: 'Campus Toolkit' },
  { icon: 'fa-folder-open', title: 'Resource Center' },
  { icon: 'fa-bag-shopping', title: 'Campus Shop' },
]

const initialForm = {
  businessName: '',
  contactName: '',
  email: '',
  website: '',
  promotion: '',
  placement: 'Recommend a suitable placement',
  duration: 'Not decided yet',
  budget: '',
  message: '',
}

export default function AdvertisePage() {
  const [form, setForm] = useState(initialForm)

  const updateField = (
    field: keyof typeof initialForm,
    value: string
  ) => {
    setForm(previous => ({
      ...previous,
      [field]: value,
    }))
  }

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    const message = [
      '*FINDONECAMPUS — ADVERTISING ENQUIRY*',
      '',
      'Hello FindOneCampus,',
      '',
      'I would like to enquire about advertising on your platform.',
      '',
      '*BUSINESS INFORMATION*',
      `Business / Organisation: ${form.businessName.trim()}`,
      `Contact person: ${form.contactName.trim()}`,
      `Email: ${form.email.trim() || 'Not provided'}`,
      `Website / Social page: ${form.website.trim() || 'Not provided'}`,
      '',
      '*CAMPAIGN DETAILS*',
      `Advertising purpose: ${form.promotion}`,
      `Preferred placement: ${form.placement}`,
      `Campaign duration: ${form.duration}`,
      `Estimated budget: ${form.budget.trim() || 'Open for discussion'}`,
      '',
      '*ABOUT THE CAMPAIGN*',
      form.message.trim() || 'I would like to discuss further.',
      '',
      'Please advise on suitable advertising options, availability and pricing.',
      '',
      'Thank you.',
    ].join('\n')

    const whatsappUrl =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`

    window.location.assign(whatsappUrl)
  }

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-16 lg:py-28">

      {/* HERO SECTION */}
      <section
        className="relative overflow-hidden rounded-2xl px-6 py-10 sm:px-12 sm:py-16 mb-12 lg:mb-16"
        style={{
          background: '#191B20',
          color: '#FFFFFF',
        }}
      >

        {/* BACKGROUND ICON */}
        <div
          className="absolute -right-10 -bottom-16 pointer-events-none select-none hidden sm:block"
          aria-hidden="true"
        >
          <i
            className="fas fa-bullhorn text-[280px] lg:text-[360px]"
            style={{
              color: 'rgba(255,255,255,0.045)',
            }}
          />
        </div>

        <div className="relative max-w-3xl">

          <div
            className="text-xs uppercase tracking-[0.2em] font-semibold mb-5"
            style={{ color: '#E6C46F' }}
          >
            Advertise with FindOneCampus
          </div>

          <h1 className="serif text-4xl sm:text-5xl lg:text-7xl leading-tight mb-5">
            Reach a global{' '}
            <span style={{ color: '#E6C46F' }}>
              audience.
            </span>
          </h1>

          <p className="text-sm sm:text-lg leading-relaxed text-white/75 max-w-2xl">
            Connect your business with professionals,
            entrepreneurs, learners and potential customers.
            Put your brand where people are already searching
            for knowledge, services and opportunities.
          </p>

          <a
            href="#advertising-enquiry"
            className="inline-flex items-center gap-2 bg-white text-gray-900 px-5 py-3 rounded-xl font-semibold text-sm mt-7 hover:bg-gray-100 transition"
          >
            Start your campaign
            <i
              className="fas fa-arrow-down text-xs"
              aria-hidden="true"
            />
          </a>

        </div>
      </section>

      {/* MAIN ADVERTISING SECTION */}
      <section
        id="advertising-enquiry"
        className="grid lg:grid-cols-[0.85fr_1.15fr] gap-8 lg:gap-16 items-start scroll-mt-24"
      >

        {/* LEFT SIDE */}
        <div className="min-w-0">

          <div className="section-label mb-5">
            Grow your visibility
          </div>

          <h2 className="serif text-3xl sm:text-4xl lg:text-5xl mb-5">
            Put your business{' '}
            <span className="gradient-text">
              in the right place.
            </span>
          </h2>

          <p className="text-muted leading-relaxed mb-8">
            Whether you are introducing a new product,
            promoting your services or looking to expand
            your brand&apos;s visibility, we can discuss an
            advertising placement that suits your objectives
            and budget.
          </p>

          <h3 className="font-semibold text-lg mb-5">
            Available advertising placements
          </h3>

          <div className="grid grid-cols-2 gap-3 mb-8">

            {placements.map(placement => (
              <div
                key={placement.title}
                className="premium-card p-3 sm:p-4 flex items-center gap-3 min-w-0"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <i
                    className={`fas ${placement.icon}`}
                    aria-hidden="true"
                  />
                </div>

                <span className="text-xs sm:text-sm font-medium leading-snug">
                  {placement.title}
                </span>
              </div>
            ))}

          </div>

          {/* HOW IT WORKS */}
          <div className="premium-card p-5 sm:p-6">

            <h3 className="font-semibold mb-4">
              How it works
            </h3>

            <div className="space-y-4 text-sm text-muted">

              <div className="flex items-start gap-3">
                <i className="fas fa-check-circle text-primary mt-1" />

                <p>
                  Tell us about your business and campaign.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <i className="fas fa-check-circle text-primary mt-1" />

                <p>
                  We discuss suitable placements, availability
                  and pricing.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <i className="fas fa-check-circle text-primary mt-1" />

                <p>
                  Your advertisement is published once the
                  campaign arrangements are confirmed.
                </p>
              </div>

            </div>
          </div>

        </div>

        {/* RIGHT SIDE — ENQUIRY FORM */}
        <div className="premium-card p-5 sm:p-8 lg:p-10 min-w-0">

          <div className="flex items-center gap-4 mb-7">

            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <i
                className="fas fa-bullhorn text-xl"
                aria-hidden="true"
              />
            </div>

            <div>
              <h2 className="serif text-2xl sm:text-3xl">
                Advertising enquiry
              </h2>

              <p className="text-sm text-muted mt-1">
                Let&apos;s discuss your campaign.
              </p>
            </div>

          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >

            {/* BUSINESS NAME */}
            <div>
              <label
                htmlFor="businessName"
                className="block text-sm font-medium mb-2"
              >
                Business or organisation name *
              </label>

              <input
                id="businessName"
                type="text"
                required
                maxLength={150}
                autoComplete="organization"
                className="form-input w-full"
                placeholder="Your business name"
                value={form.businessName}
                onChange={e =>
                  updateField('businessName', e.target.value)
                }
              />
            </div>

            {/* CONTACT DETAILS */}
            <div className="grid sm:grid-cols-2 gap-4">

              <div className="min-w-0">
                <label
                  htmlFor="contactName"
                  className="block text-sm font-medium mb-2"
                >
                  Contact person *
                </label>

                <input
                  id="contactName"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="name"
                  className="form-input w-full"
                  placeholder="Full name"
                  value={form.contactName}
                  onChange={e =>
                    updateField('contactName', e.target.value)
                  }
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="email"
                  className="block text-sm font-medium mb-2"
                >
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  maxLength={150}
                  autoComplete="email"
                  className="form-input w-full"
                  placeholder="you@company.com"
                  value={form.email}
                  onChange={e =>
                    updateField('email', e.target.value)
                  }
                />
              </div>

            </div>

            {/* WEBSITE */}
            <div>
              <label
                htmlFor="website"
                className="block text-sm font-medium mb-2"
              >
                Website or social media page
              </label>

              <input
                id="website"
                type="text"
                maxLength={300}
                className="form-input w-full"
                placeholder="Website or social media link"
                value={form.website}
                onChange={e =>
                  updateField('website', e.target.value)
                }
              />
            </div>

            {/* PURPOSE */}
            <div>
              <label
                htmlFor="promotion"
                className="block text-sm font-medium mb-2"
              >
                What would you like to advertise? *
              </label>

              <select
                id="promotion"
                required
                className="form-input w-full"
                value={form.promotion}
                onChange={e =>
                  updateField('promotion', e.target.value)
                }
              >
                <option value="" disabled>
                  Select advertising purpose
                </option>

                <option>Business or professional services</option>
                <option>Products and merchandise</option>
                <option>Books and courses</option>
                <option>Events and programmes</option>
                <option>Jobs and opportunities</option>
                <option>Brand awareness</option>
                <option>Other</option>

              </select>
            </div>

            {/* PLACEMENT AND DURATION */}
            <div className="grid sm:grid-cols-2 gap-4">

              <div className="min-w-0">

                <label
                  htmlFor="placement"
                  className="block text-sm font-medium mb-2"
                >
                  Preferred placement
                </label>

                <select
                  id="placement"
                  className="form-input w-full"
                  value={form.placement}
                  onChange={e =>
                    updateField('placement', e.target.value)
                  }
                >
                  <option>Recommend a suitable placement</option>
                  <option>Homepage</option>
                  <option>Provider Directory</option>
                  <option>Books</option>
                  <option>Courses</option>
                  <option>Campus Toolkit</option>
                  <option>Resource Center</option>
                  <option>Campus Shop</option>
                  <option>Multiple placements</option>
                </select>

              </div>

              <div className="min-w-0">

                <label
                  htmlFor="duration"
                  className="block text-sm font-medium mb-2"
                >
                  Campaign duration
                </label>

                <select
                  id="duration"
                  className="form-input w-full"
                  value={form.duration}
                  onChange={e =>
                    updateField('duration', e.target.value)
                  }
                >
                  <option>Not decided yet</option>
                  <option>7 days</option>
                  <option>14 days</option>
                  <option>1 month</option>
                  <option>3 months</option>
                  <option>6 months</option>
                  <option>Long-term partnership</option>
                </select>

              </div>

            </div>

            {/* BUDGET */}
            <div>
              <label
                htmlFor="budget"
                className="block text-sm font-medium mb-2"
              >
                Estimated advertising budget
              </label>

              <input
                id="budget"
                type="text"
                maxLength={100}
                className="form-input w-full"
                placeholder="Enter your budget or leave open for discussion"
                value={form.budget}
                onChange={e =>
                  updateField('budget', e.target.value)
                }
              />
            </div>

            {/* CAMPAIGN DESCRIPTION */}
            <div>
              <label
                htmlFor="message"
                className="block text-sm font-medium mb-2"
              >
                Tell us about your campaign
              </label>

              <textarea
                id="message"
                rows={5}
                maxLength={1000}
                className="form-input w-full resize-y"
                placeholder="Describe what you want to promote and what you hope to achieve..."
                value={form.message}
                onChange={e =>
                  updateField('message', e.target.value)
                }
              />
            </div>

            {/* WHATSAPP BUTTON */}
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-3 rounded-xl px-5 py-4 font-semibold text-sm sm:text-base text-white transition-colors hover:opacity-90"
              style={{ backgroundColor: '#15803D' }}
            >
              <i
                className="fab fa-whatsapp text-xl"
                aria-hidden="true"
              />
              Send enquiry via WhatsApp
            </button>

            <p className="text-xs text-muted text-center leading-relaxed">
              Review your enquiry in WhatsApp and press Send
              to start a conversation with our team.
            </p>

          </form>

        </div>

      </section>

    </div>
  )
}