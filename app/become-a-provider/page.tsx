'use client'

import { useState, useEffect, useRef } from 'react'
import {
  UserRound,
  BriefcaseBusiness,
  Wrench,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mail,
  MapPin,
  GraduationCap,
  ShieldCheck,
  Building2,
  Sparkles,
  ChevronRight,
  ChevronDown,
  LoaderCircle,
  BadgeCheck,
  ClipboardCheck,
  Globe2
} from 'lucide-react'

import { supabase } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import * as countryCodes from 'country-codes-list'

// ==================================================
// CONFIGURATION
// ==================================================

const CATEGORIES = [
  'Technology & IT',
  'Design & Creatives',
  'Business & Finance',
  'Media & Entertainment',
  'Education & Training',
  'Health & Wellness',
  'Beauty & Fashion',
  'Food & Catering',
  'Events & Planning',
  'Home & Repair Services',
  'Construction & Engineering',
  'Real Estate',
  'Logistics & Transport',
  'Agriculture & Environment',
  'Legal & Admin Services'
]

const ALL_COUNTRY_CODES = countryCodes.customList(
  'countryCallingCode',
  '{countryNameEn} (+{countryCallingCode})'
)

const uniqueCodesMap = new Map<
  string,
  { code: string; name: string }
>()

Object.values(ALL_COUNTRY_CODES).forEach(label => {
  const match = label.match(/\(\+(\d+)\)/)

  if (match) {
    const dialCode = `+${match[1]}`

    if (!uniqueCodesMap.has(dialCode)) {
      uniqueCodesMap.set(dialCode, {
        code: dialCode,
        name: label.split(' (')[0]
      })
    }
  }
})

const GLOBAL_CODES = Array.from(
  uniqueCodesMap.values()
).sort((a, b) => a.name.localeCompare(b.name))

const CODE_TO_COUNTRY_MAP: Record<string, string> = {}

GLOBAL_CODES.forEach(c => {
  CODE_TO_COUNTRY_MAP[c.code] = c.name
})

const MAX_BIO_LENGTH = 140

type ProviderType =
  | 'professional'
  | 'business'
  | 'skilled'

const STEPS = [
  {
    title: 'Registration Type',
    icon: UserRound
  },
  {
    title: 'Profile Information',
    icon: BriefcaseBusiness
  },
  {
    title: 'Complete Registration',
    icon: ShieldCheck
  }
]

const PROVIDER_TYPES = [
  {
    id: 'professional' as ProviderType,
    icon: UserRound,
    title: 'Independent Professional',
    description:
      'I offer professional services independently, based on my expertise or qualifications.'
  },
  {
    id: 'business' as ProviderType,
    icon: Building2,
    title: 'Business or Organisation',
    description:
      'I represent a business, company, agency or organisation.'
  },
  {
    id: 'skilled' as ProviderType,
    icon: Wrench,
    title: 'Skilled Service Provider',
    description:
      'I offer practical skills, trades, crafts or specialised services.'
  }
]

// ==================================================
// REGISTRATION PAGE
// ==================================================

export default function BecomeProvider() {
  const router = useRouter()

  const [step, setStep] = useState(0)

  const [providerType, setProviderType] =
    useState<ProviderType | ''>('')

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const [consentAccepted, setConsentAccepted] =
    useState(false)

  const [showEducation, setShowEducation] =
    useState(false)

  const [showReview, setShowReview] =
    useState(false)

  const [direction, setDirection] =
    useState<'forward' | 'backward'>('forward')

  const [errors, setErrors] =
    useState<Record<string, string>>({})

  const [formError, setFormError] = useState('')

  const stepHeadingRef = useRef<HTMLDivElement>(null)
  const previousStepRef = useRef(step)

  const [inclusionRequested, setInclusionRequested] = useState(false)
  const [inclusionConsent, setInclusionConsent] = useState(false)
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    category: '',
    profession: '',
    bio: '',
    skills: '',
    country_code: '+234',
    whatsapp_local: '',
    country: 'Nigeria',
    city: '',
    education_level: '',
    school: ''
  })

  const isBusiness = providerType === 'business'
  const isSkilled = providerType === 'skilled'

  const selectedType = PROVIDER_TYPES.find(
    type => type.id === providerType
  )

  const SelectedIcon = selectedType?.icon || UserRound

  // ==================================================
  // SMOOTH STEP TRANSITIONS
  // ==================================================

  useEffect(() => {
    if (previousStepRef.current !== step) {
      const element = stepHeadingRef.current

      if (element) {
        const rect = element.getBoundingClientRect()

        // Only scroll when the new step heading
        // is outside the comfortable viewing area.

        if (
          rect.top < 90 ||
          rect.top > window.innerHeight * 0.45
        ) {
          element.scrollIntoView({
            behavior: window.matchMedia(
              '(prefers-reduced-motion: reduce)'
            ).matches
              ? 'auto'
              : 'smooth',
            block: 'start'
          })
        }
      }

      previousStepRef.current = step
    }
  }, [step])

  const goToStep = (targetStep: number) => {
    setDirection(
      targetStep < step ? 'backward' : 'forward'
    )

    setStep(targetStep)
  }

  // ==================================================
  // AUTOMATIC ACCOUNT TYPE SELECTION
  // ==================================================

  const selectProviderType = (type: ProviderType) => {
    if (loading) return

    setProviderType(type)
    setErrors({})
    setFormError('')
    setDirection('forward')

    // Automatically advance after selection.
    // No additional Continue button is required.

    setStep(1)
  }

  // ==================================================
  // INPUT HANDLING
  // ==================================================

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement |
      HTMLTextAreaElement |
      HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target

    if (
      name === 'bio' &&
      value.length > MAX_BIO_LENGTH
    ) {
      return
    }

    setForm(prev => ({
      ...prev,
      [name]: value,

      ...(name === 'country_code'
        ? {
            country:
              CODE_TO_COUNTRY_MAP[value] || ''
          }
        : {})
    }))

    setErrors(prev => {
      const updated = { ...prev }
      delete updated[name]

      if (name === 'country_code') {
        delete updated.country
        delete updated.whatsapp_local
      }

      return updated
    })

    setFormError('')
  }

  const getInputClass = (name: string) =>
    `form-input w-full min-w-0 transition-all duration-200 ${
      errors[name]
        ? '!border-red-500 focus:!ring-red-500/20 bg-red-50/30'
        : ''
    }`

  // ==================================================
  // WHATSAPP NUMBER FORMATTING
  // ==================================================

  const getWhatsAppNumber = () => {
    let localNumber = form.whatsapp_local
      .trim()
      .replace(/[\s\-+]/g, '')

    if (localNumber.startsWith('0')) {
      localNumber = localNumber.slice(1)
    }

    return (
      form.country_code.replace('+', '') +
      localNumber
    )
  }

  // ==================================================
  // STEP VALIDATION
  // ==================================================

  const getStepErrors = (currentStep: number) => {
    const newErrors: Record<string, string> = {}

    // STEP 1: ACCOUNT TYPE

    if (currentStep === 0) {
      if (!providerType) {
        newErrors.providerType =
          'Please select a registration type.'
      }
    }

    // STEP 2: PERSONAL AND PROFESSIONAL PROFILE

    if (currentStep === 1) {
      if (!form.full_name.trim()) {
        newErrors.full_name =
          'Please enter your full name.'
      }

      if (!form.email.trim()) {
        newErrors.email =
          'Please enter your email address.'
      } else if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
          form.email.trim()
        )
      ) {
        newErrors.email =
          'Please enter a valid email address.'
      }

      if (!form.category) {
        newErrors.category =
          'Please select a service category.'
      }

      if (!form.profession.trim()) {
        newErrors.profession = isBusiness
          ? 'Please enter your business name.'
          : isSkilled
            ? 'Please enter your trade or service.'
            : 'Please enter your professional title.'
      }

      if (!form.bio.trim()) {
        newErrors.bio =
          'Please provide a short description.'
      }

      if (form.bio.length > MAX_BIO_LENGTH) {
        newErrors.bio =
          `Your description cannot exceed ${MAX_BIO_LENGTH} characters.`
      }

      if (
        isSkilled &&
        !form.skills.split(',').some(s => s.trim())
      ) {
        newErrors.skills =
          'Please enter at least one skill.'
      }
    }

    // STEP 3: CONTACT AND CONSENT

    if (currentStep === 2) {
      const cleanLocal = form.whatsapp_local
        .trim()
        .replace(/[\s\-+]/g, '')

      if (!cleanLocal) {
        newErrors.whatsapp_local =
          'Please enter your WhatsApp number.'
      } else if (
        !/^\d{7,15}$/.test(cleanLocal) ||
        getWhatsAppNumber().length > 15
      ) {
        newErrors.whatsapp_local =
          'Please enter a valid phone number.'
      }

      if (!form.country.trim()) {
        newErrors.country =
          'Please enter your country.'
      }

      if (!form.city.trim()) {
        newErrors.city =
          'Please enter your city.'
      }

      if (!consentAccepted) {
        newErrors.consentAccepted =
          'Please accept the Terms of Service and Privacy Policy.'
      }
    }

    return newErrors
  }

  // ==================================================
  // NAVIGATION
  // ==================================================

  const nextStep = () => {
    setFormError('')

    const newErrors = getStepErrors(step)

    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) {
      return
    }

    if (step < STEPS.length - 1) {
      goToStep(step + 1)
    }
  }

  const previousStep = () => {
    if (loading) return

    setErrors({})
    setFormError('')

    goToStep(Math.max(0, step - 1))
  }

  // ==================================================
  // REGISTRATION SUBMISSION
  // ==================================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (loading) return

    if (step < STEPS.length - 1) {
      nextStep()
      return
    }

    // Validate all three stages before registration.

    for (let index = 0; index < STEPS.length; index++) {
      const stepErrors = getStepErrors(index)

      if (Object.keys(stepErrors).length > 0) {
        setErrors(stepErrors)

        goToStep(index)

        setFormError(
          'Please complete all required information.'
        )

        return
      }
    }

    setLoading(true)
    setErrors({})
    setFormError('')

    const trimmedForm = {
      full_name: form.full_name.trim(),
      email: form.email.trim().toLowerCase(),
      category: form.category.trim(),
      profession: form.profession.trim(),
      bio: form.bio.trim(),
      skills: form.skills.trim(),
      whatsapp: getWhatsAppNumber(),
      country: form.country.trim(),
      city: form.city.trim()
    }

    try {
      // Check for duplicate email and WhatsApp.

      const {
        data: existingUsers,
        error: checkError
      } = await supabase
        .from('providers')
        .select('email, whatsapp')
        .or(
          `email.eq.${trimmedForm.email},whatsapp.eq.${trimmedForm.whatsapp}`
        )

      if (checkError) throw checkError

      const duplicateEmail = existingUsers?.some(
        user => user.email === trimmedForm.email
      )

      const duplicateWhatsApp = existingUsers?.some(
        user => user.whatsapp === trimmedForm.whatsapp
      )

      if (duplicateEmail || duplicateWhatsApp) {
        const duplicateErrors: Record<string, string> = {}

        if (duplicateEmail) {
          duplicateErrors.email =
            'This email is already registered. Try logging in instead.'
        }

        if (duplicateWhatsApp) {
          duplicateErrors.whatsapp_local =
            'This WhatsApp number is already registered.'
        }

        setErrors(duplicateErrors)

        goToStep(duplicateEmail ? 1 : 2)

        setFormError(
          'An account with these details already exists.'
        )

        return
      }

      // Insert using the existing providers table.

      const { data, error } = await supabase
        .from('providers')
        .insert({
          full_name: trimmedForm.full_name,
          email: trimmedForm.email,
          category: trimmedForm.category,
          profession: trimmedForm.profession,
          bio: trimmedForm.bio,

          skills: trimmedForm.skills
            ? trimmedForm.skills
                .split(',')
                .map(s => s.trim())
                .filter(Boolean)
            : [],

          whatsapp: trimmedForm.whatsapp,
          country: trimmedForm.country,
          city: trimmedForm.city,

          education_level: form.education_level.trim(),
          school: form.school.trim(),

          social_links: {},
          is_approved: true,
          verification_status: 'not_verified',
          inclusion_intake: inclusionRequested ? (inclusionConsent ? 'public' : 'private') : null
        })
        .select()
        .single()

      if (error) throw error

      if (data) {
        localStorage.setItem(
          'foc_provider',
          JSON.stringify(data)
        )

        setSuccess(true)

        window.scrollTo({
          top: 0,
          behavior: window.matchMedia(
            '(prefers-reduced-motion: reduce)'
          ).matches
            ? 'auto'
            : 'smooth'
        })
      }

    } catch (err: any) {
      console.error(
        'Provider registration error:',
        err
      )

      setFormError(
        err.message ||
        'Something went wrong while creating your account. Please try again.'
      )

    } finally {
      setLoading(false)
    }
  }

  // ==================================================
  // BUSINESS VERIFICATION
  // ==================================================

  const verificationEmail = () => {
    const subject =
      `Business Verification Request - ${form.profession}`

    const body = `
Hello FindOneCampus Verification Team,

I have successfully registered my business on FindOneCampus and would like to request business verification.

BUSINESS INFORMATION

Business Name: ${form.profession}
Business Category: ${form.category}
Business Description: ${form.bio}

OWNER INFORMATION

Full Name: ${form.full_name}
Email: ${form.email}
WhatsApp: +${getWhatsAppNumber()}
Location: ${form.city}, ${form.country}

I would like my business to be reviewed for the FindOneCampus verified business badge.

Please let me know the necessary verification requirements and supporting documents.

Thank you.
    `.trim()

    return `mailto:findonecampus@yahoo.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  // ==================================================
  // SUCCESS SCREEN
  // ==================================================

  if (success) {
    return (
      <div className="max-w-2xl mx-auto px-5 lg:px-10 py-24 md:py-32">

        <div className="premium-card p-7 md:p-12 text-center space-y-7 animate-success">

          <div className="w-20 h-20 mx-auto bg-green-100 text-green-600 rounded-full flex items-center justify-center">
            <CheckCircle2
              size={42}
              strokeWidth={1.7}
            />
          </div>

          <div>

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary mb-3">
              WELCOME TO FINDONECAMPUS
            </p>

            <h1 className="serif text-3xl md:text-4xl font-bold mb-3">
              Registration Successful!
            </h1>

            <p className="text-muted text-sm leading-relaxed">
              Your provider account has been created successfully.
              You're now one step closer to connecting with
              people who need your services.
            </p>

          </div>

          <div className="bg-paper border border-black/5 rounded-xl p-5 text-left space-y-3">

            <div className="flex items-center gap-3">

              <SelectedIcon
                className="text-primary"
                size={22}
              />

              <div>

                <p className="font-bold">
                  {form.profession}
                </p>

                <p className="text-xs text-muted">
                  {form.category}
                </p>

              </div>

            </div>

            <div className="flex items-center gap-2 text-xs text-muted">
              <MapPin size={14} />
              {form.city}, {form.country}
            </div>

            <div className="pt-2">

              <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-full bg-amber-50 text-amber-700">
                <ShieldCheck size={15} />
                Not yet verified
              </span>

            </div>

          </div>

          {isBusiness && (
            <div className="border border-black/10 rounded-xl p-5 md:p-6 text-left space-y-4">

              <div className="flex items-center gap-3">

                <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <BadgeCheck size={23} />
                </div>

                <div>

                  <h3 className="font-bold text-lg">
                    Verify Your Business
                  </h3>

                  <p className="text-xs text-muted">
                    Build trust with a verified business badge.
                  </p>

                </div>

              </div>

              <p className="text-sm text-muted leading-relaxed">
                Request a business verification review.
                Our team will review your information and
                supporting documents before awarding
                your verification badge.
              </p>

              <a
                href={verificationEmail()}
                className="btn-primary w-full justify-center !py-4 flex items-center gap-2"
              >
                <Mail size={18} />
                Request Business Verification
              </a>

              <p className="text-xs text-muted text-center">
                Verification is subject to review and approval.
              </p>

            </div>
          )}

          <button
            onClick={() =>
              router.push('/dashboard/provider')
            }
            className="btn-primary w-full justify-center !py-4 flex items-center gap-2"
          >
            Go to Your Dashboard
            <ArrowRight size={18} />
          </button>

        </div>

        <AnimationStyles />

      </div>
    )
  }

  // ==================================================
  // MAIN REGISTRATION INTERFACE
  // ==================================================

  return (
    <div className="max-w-2xl mx-auto px-5 lg:px-10 py-24 md:py-32">

      {/* PAGE HEADER */}

      <div className="text-center mb-8">

        <div className="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-[0.2em] mb-4">
          <Sparkles size={15} />
          JOIN FINDONECAMPUS
        </div>

        <h1 className="serif text-3xl md:text-5xl mb-3">
          Become a{' '}
          <span className="gradient-text">
            Provider
          </span>
        </h1>

        <p className="text-muted text-sm md:text-base max-w-md mx-auto leading-relaxed">
          Get discovered. Connect with opportunities.
          Let's create your provider profile.
        </p>

      </div>

      {/* THREE-STEP PROGRESS */}

      <div className="mb-6">

        <div className="flex justify-between items-center gap-3 mb-3">

          <span className="text-xs font-bold text-muted tracking-wider shrink-0">
            STEP {step + 1} OF {STEPS.length}
          </span>

          <span className="text-xs font-semibold text-primary text-right">
            {STEPS[step].title}
          </span>

        </div>

        <div className="flex gap-2">

          {STEPS.map((item, index) => (
            <div
              key={item.title}
              className="h-1.5 flex-1 bg-black/5 rounded-full overflow-hidden"
            >

              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  index <= step
                    ? 'w-full bg-primary'
                    : 'w-0'
                }`}
              />

            </div>
          ))}

        </div>

      </div>

      {/* FORM */}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="premium-card p-5 sm:p-7 md:p-9 overflow-hidden"
      >

        {formError && (
          <div
            role="alert"
            className="p-4 mb-5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm animate-error"
          >
            {formError}
          </div>
        )}

        <fieldset
          disabled={loading}
          className="min-w-0 border-0 p-0 m-0"
        >

          <div
            key={step}
            ref={stepHeadingRef}
            className={`scroll-mt-24 ${
              direction === 'forward'
                ? 'step-enter-forward'
                : 'step-enter-backward'
            }`}
          >

            {/* ======================================
                STEP 1: REGISTRATION TYPE
            ====================================== */}

            {step === 0 && (
              <div className="space-y-5">

                <StepHeading
                  eyebrow="LET'S GET STARTED"
                  title="How would you like to register?"
                  description="Choose the option that best describes how you offer your services."
                />

                <div className="space-y-3">

                  {PROVIDER_TYPES.map(type => {
                    const Icon = type.icon

                    const selected =
                      providerType === type.id

                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() =>
                          selectProviderType(type.id)
                        }
                        className={`provider-option group w-full text-left p-4 md:p-5 rounded-xl border-2 flex items-center gap-3 md:gap-4 ${
                          selected
                            ? 'border-primary bg-primary/5'
                            : 'border-black/10 hover:border-primary/50 hover:bg-primary/[0.025]'
                        }`}
                      >

                        <div
                          className={`w-11 h-11 md:w-12 md:h-12 shrink-0 rounded-xl flex items-center justify-center transition-all duration-300 ${
                            selected
                              ? 'bg-primary text-white'
                              : 'bg-paper text-primary group-hover:bg-primary group-hover:text-white'
                          }`}
                        >
                          <Icon
                            size={23}
                            strokeWidth={1.8}
                          />
                        </div>

                        <div className="flex-1 min-w-0">

                          <h3 className="font-bold text-sm md:text-base">
                            {type.title}
                          </h3>

                          <p className="text-xs md:text-sm text-muted mt-1.5 leading-relaxed">
                            {type.description}
                          </p>

                        </div>

                        <ChevronRight
                          size={19}
                          className="text-primary shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                        />

                      </button>
                    )
                  })}

                </div>

                {errors.providerType && (
                  <p className="text-red-500 text-xs animate-error">
                    {errors.providerType}
                  </p>
                )}

                <p className="text-center text-xs text-muted pt-2">
                  Select an option to continue.
                </p>

              </div>
            )}

            {/* ======================================
                STEP 2: PROFILE INFORMATION
            ====================================== */}

            {step === 1 && (
              <div className="space-y-5">

                {/* SELECTED REGISTRATION TYPE */}

                <div className="flex items-center justify-between gap-3">

                  <div className="inline-flex items-center gap-2 bg-primary/5 border border-primary/10 text-primary rounded-full px-3 py-2">

                    <SelectedIcon size={15} />

                    <span className="text-[11px] font-semibold">
                      {selectedType?.title}
                    </span>

                  </div>

                  <button
                    type="button"
                    onClick={previousStep}
                    className="text-xs font-semibold text-muted hover:text-primary transition shrink-0"
                  >
                    Change
                  </button>

                </div>

                <StepHeading
                  eyebrow="YOUR PROFILE"
                  title={
                    isBusiness
                      ? "Let's set up your business."
                      : isSkilled
                        ? "Let's showcase your skills."
                        : "Let's build your professional profile."
                  }
                  description={
                    isBusiness
                      ? 'Tell us about yourself and the business you represent.'
                      : isSkilled
                        ? 'Tell us about yourself and the practical services you offer.'
                        : 'Introduce yourself and the professional services you provide.'
                  }
                />

                {/* PERSONAL INFORMATION */}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  <InputField
                    name="full_name"
                    label={
                      isBusiness
                        ? 'Owner / Representative Name *'
                        : 'Full Name *'
                    }
                    error={errors.full_name}
                  >

                    <input
                      id="full_name"
                      name="full_name"
                      value={form.full_name}
                      onChange={handleChange}
                      className={getInputClass('full_name')}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      required
                    />

                  </InputField>

                  <InputField
                    name="email"
                    label="Email Address *"
                    error={errors.email}
                  >

                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      className={getInputClass('email')}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                    />

                  </InputField>

                </div>

                {/* PROFESSION AND CATEGORY */}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  <InputField
                    name="profession"
                    label={
                      isBusiness
                        ? 'Business Name *'
                        : isSkilled
                          ? 'Trade or Service *'
                          : 'Professional Title *'
                    }
                    error={errors.profession}
                  >

                    <input
                      id="profession"
                      name="profession"
                      value={form.profession}
                      onChange={handleChange}
                      className={getInputClass('profession')}
                      placeholder={
                        isBusiness
                          ? 'e.g. Bright Future Ltd'
                          : isSkilled
                            ? 'e.g. Electrician'
                            : 'e.g. Software Developer'
                      }
                      required
                    />

                  </InputField>

                  <InputField
                    name="category"
                    label="Service Category *"
                    error={errors.category}
                  >

                    <select
                      id="category"
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      className={getInputClass('category')}
                      required
                    >

                      <option value="">
                        Select a category
                      </option>

                      {CATEGORIES.map(category => (
                        <option
                          key={category}
                          value={category}
                        >
                          {category}
                        </option>
                      ))}

                    </select>

                  </InputField>

                </div>

                {/* BIO */}

                <InputField
                  name="bio"
                  label={
                    isBusiness
                      ? 'Business Description *'
                      : 'Short Bio *'
                  }
                  error={errors.bio}
                >

                  <textarea
                    id="bio"
                    name="bio"
                    rows={3}
                    maxLength={MAX_BIO_LENGTH}
                    value={form.bio}
                    onChange={handleChange}
                    className={`${getInputClass('bio')} resize-none`}
                    placeholder={
                      isBusiness
                        ? 'Briefly describe your business and what you offer...'
                        : isSkilled
                          ? 'Describe your trade, experience and services...'
                          : 'Briefly describe your expertise and services...'
                    }
                    required
                  />

                  <div
                    className={`text-right text-[11px] mt-1 ${
                      form.bio.length >= MAX_BIO_LENGTH
                        ? 'text-red-500 font-semibold'
                        : 'text-muted'
                    }`}
                  >
                    {form.bio.length}/{MAX_BIO_LENGTH} characters
                  </div>

                </InputField>

                {/* SKILLS */}

                <InputField
                  name="skills"
                  label={
                    isBusiness
                      ? 'Services / Specialisations (Optional)'
                      : isSkilled
                        ? 'Your Skills *'
                        : 'Skills (Optional)'
                  }
                  error={errors.skills}
                >

                  <input
                    id="skills"
                    name="skills"
                    value={form.skills}
                    onChange={handleChange}
                    className={getInputClass('skills')}
                    placeholder={
                      isBusiness
                        ? 'e.g. Consulting, logistics, marketing'
                        : isSkilled
                          ? 'e.g. Repairs, installation, maintenance'
                          : 'e.g. Design, development, consulting'
                    }
                    required={isSkilled}
                  />

                  <p className="text-[11px] text-muted mt-2">
                    Separate multiple skills with commas.
                  </p>

                </InputField>

                {/* OPTIONAL EDUCATION */}

                <div className="border border-black/10 rounded-xl overflow-hidden">

                  <button
                    type="button"
                    onClick={() =>
                      setShowEducation(prev => !prev)
                    }
                    aria-expanded={showEducation}
                    aria-controls="education-fields"
                    className="w-full flex items-center gap-3 p-4 text-left hover:bg-paper transition"
                  >

                    <div className="w-9 h-9 rounded-lg bg-paper text-primary flex items-center justify-center shrink-0">
                      <GraduationCap size={19} />
                    </div>

                    <div className="flex-1 min-w-0">

                      <h3 className="font-semibold text-sm">
                        Educational Background
                      </h3>

                      <p className="text-[11px] text-muted mt-0.5">
                        Optional — add your qualifications
                      </p>

                    </div>

                    <ChevronDown
                      size={17}
                      className={`text-muted shrink-0 transition-transform duration-300 ${
                        showEducation
                          ? 'rotate-180'
                          : ''
                      }`}
                    />

                  </button>

                  <div
                    id="education-fields"
                    className={`expandable-content ${
                      showEducation ? 'expanded' : ''
                    }`}
                    inert={!showEducation}
                  >

                    <div className="overflow-hidden">

                      <div className="px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">

                        <InputField
                          name="education_level"
                          label="Highest Education Level"
                        >

                          <input
                            id="education_level"
                            name="education_level"
                            value={form.education_level}
                            onChange={handleChange}
                            className="form-input w-full"
                            placeholder="e.g. B.Sc, HND, SSCE"
                          />

                        </InputField>

                        <InputField
                          name="school"
                          label="School Attended"
                        >

                          <input
                            id="school"
                            name="school"
                            value={form.school}
                            onChange={handleChange}
                            className="form-input w-full"
                            placeholder="Name of institution"
                          />

                        </InputField>

                      </div>

                    </div>

                  </div>

                </div>

              </div>
            )}

            {/* ======================================
                STEP 3: CONTACT AND REGISTRATION
            ====================================== */}

            {step === 2 && (
              <div className="space-y-5">

                {/* PROFILE PREVIEW */}

                <div className="flex items-center gap-3 p-3 rounded-xl bg-paper border border-black/5">

                  <div className="w-11 h-11 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <SelectedIcon size={23} />
                  </div>

                  <div className="flex-1 min-w-0">

                    <p className="font-bold text-sm truncate">
                      {form.profession}
                    </p>

                    <p className="text-xs text-muted truncate">
                      {form.category}
                    </p>

                  </div>

                  <CheckCircle2
                    size={19}
                    className="text-green-600 shrink-0"
                  />

                </div>

                <StepHeading
                  eyebrow="ALMOST THERE"
                  title="Let's get you connected."
                  description="Add your contact details and complete your provider registration."
                />

                {/* WHATSAPP */}

                <InputField
                  name="whatsapp_local"
                  label="WhatsApp Number *"
                  error={errors.whatsapp_local}
                >

                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-2 sm:gap-3">

                    <select
                      name="country_code"
                      aria-label="Country calling code"
                      value={form.country_code}
                      onChange={handleChange}
                      className="form-input w-full min-w-0 text-xs sm:text-sm"
                    >

                      {GLOBAL_CODES.map(country => (
                        <option
                          key={country.code}
                          value={country.code}
                        >
                          {country.name} ({country.code})
                        </option>
                      ))}

                    </select>

                    <input
                      id="whatsapp_local"
                      name="whatsapp_local"
                      type="tel"
                      value={form.whatsapp_local}
                      onChange={handleChange}
                      className={getInputClass('whatsapp_local')}
                      placeholder="8012345678"
                      autoComplete="tel-national"
                      required
                    />

                  </div>

                  <p className="text-[11px] text-muted leading-relaxed mt-2">
                    Your WhatsApp number will be displayed on
                    your public FindOneCampus provider profile.
                    Please use a number you are comfortable
                    sharing publicly.
                  </p>

                </InputField>

                {/* LOCATION */}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  <InputField
                    name="country"
                    label="Country *"
                    error={errors.country}
                  >

                    <input
                      id="country"
                      name="country"
                      value={form.country}
                      onChange={handleChange}
                      className={getInputClass('country')}
                      placeholder="Nigeria"
                      autoComplete="country-name"
                      required
                    />

                  </InputField>

                  <InputField
                    name="city"
                    label="City *"
                    error={errors.city}
                  >

                    <input
                      id="city"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      className={getInputClass('city')}
                      placeholder="e.g. Bauchi"
                      autoComplete="address-level2"
                      required
                    />

                  </InputField>

                </div>

                <div className="flex items-start gap-2 text-[11px] text-muted">

                  <Globe2
                    size={15}
                    className="text-primary shrink-0"
                  />

                  <p>
                    Your location helps customers discover
                    providers in their area.
                  </p>

                </div>

                <fieldset className="rounded-xl border p-4 space-y-3" style={{borderColor:'var(--border)'}}><legend className="font-semibold text-sm px-1">Disability inclusion (optional)</legend><p className="text-xs text-muted">We promote equal access to professional and economic opportunities. Participation is voluntary and does not affect ordinary registration.</p><label className="flex items-start gap-2 text-sm"><input className="mt-1" type="checkbox" checked={inclusionRequested} onChange={e=>{setInclusionRequested(e.target.checked);if(!e.target.checked)setInclusionConsent(false)}}/>I identify as a person with a disability and would like the team to contact me privately about inclusion opportunities.</label>{inclusionRequested&&<label className="flex items-start gap-2 text-sm"><input className="mt-1" type="checkbox" checked={inclusionConsent} onChange={e=>setInclusionConsent(e.target.checked)}/>I consent to displaying a Disability Inclusion badge on my public profile after review. Optional.</label>}<p className="text-xs text-muted">No medical documents are required. You can ask support to remove the badge or request.</p></fieldset>
                {/* EXPANDABLE REGISTRATION REVIEW */}

                <div className="border border-black/10 rounded-xl overflow-hidden">

                  <button
                    type="button"
                    onClick={() =>
                      setShowReview(prev => !prev)
                    }
                    aria-expanded={showReview}
                    aria-controls="registration-review"
                    className="w-full flex items-center gap-3 p-4 text-left hover:bg-paper transition"
                  >

                    <div className="w-9 h-9 rounded-lg bg-paper text-primary flex items-center justify-center shrink-0">
                      <ClipboardCheck size={19} />
                    </div>

                    <div className="flex-1 min-w-0">

                      <h3 className="font-semibold text-sm">
                        Review your information
                      </h3>

                      <p className="text-[11px] text-muted mt-0.5">
                        Check your details before submitting
                      </p>

                    </div>

                    <ChevronDown
                      size={17}
                      className={`text-muted shrink-0 transition-transform duration-300 ${
                        showReview
                          ? 'rotate-180'
                          : ''
                      }`}
                    />

                  </button>

                  <div
                    id="registration-review"
                    className={`expandable-content ${
                      showReview ? 'expanded' : ''
                    }`}
                    inert={!showReview}
                  >

                    <div className="overflow-hidden">

                      <div className="px-4 pb-4 space-y-3">

                        <ReviewItem
                          label="Registration type"
                          value={selectedType?.title || ''}
                        />

                        <ReviewItem
                          label="Full name"
                          value={form.full_name}
                        />

                        <ReviewItem
                          label="Email"
                          value={form.email}
                        />

                        <ReviewItem
                          label={
                            isBusiness
                              ? 'Business name'
                              : isSkilled
                                ? 'Trade'
                                : 'Profession'
                          }
                          value={form.profession}
                        />

                        <ReviewItem
                          label="Category"
                          value={form.category}
                        />

                        <ReviewItem
                          label="Description"
                          value={form.bio}
                        />

                        <ReviewItem
                          label="Skills"
                          value={form.skills || 'Not provided'}
                        />

                        <ReviewItem
                          label="Education"
                          value={
                            form.education_level ||
                            'Not provided'
                          }
                        />

                        <ReviewItem
                          label="School"
                          value={form.school || 'Not provided'}
                        />

                        <ReviewItem
                          label="WhatsApp"
                          value={
                            form.whatsapp_local
                              ? `+${getWhatsAppNumber()}`
                              : 'Not provided'
                          }
                        />

                        <ReviewItem
                          label="Location"
                          value={`${form.city}, ${form.country}`}
                        />

                        <button
                          type="button"
                          onClick={() => {
                            setErrors({})
                            setFormError('')
                            goToStep(1)
                          }}
                          className="text-xs font-semibold text-primary flex items-center gap-2 hover:underline pt-2"
                        >
                          <ArrowLeft size={14} />
                          Edit profile information
                        </button>

                      </div>

                    </div>

                  </div>

                </div>

                {/* VERIFICATION INFORMATION */}

                <div className="flex items-start gap-2.5 bg-blue-50 border border-blue-100 rounded-xl p-3">

                  <ShieldCheck
                    size={18}
                    className="text-blue-700 shrink-0"
                  />

                  <p className="text-[11px] text-blue-800 leading-relaxed">
                    Your provider profile will initially be
                    unverified. Verification is a separate
                    review process.
                  </p>

                </div>

                {/* COMPACT TERMS AND PRIVACY CONSENT */}

                <div className="border-t border-black/5 pt-5">

                  <div className="flex items-center gap-2 mb-3">

                    <ShieldCheck
                      size={17}
                      className="text-primary"
                    />

                    <h3 className="font-semibold text-sm">
                      Terms & Privacy
                    </h3>

                  </div>

                  <p className="text-xs text-muted leading-relaxed mb-4">
                    Please read both documents before completing
                    your registration. They will open in a new tab.
                  </p>

                  <div className="flex items-start gap-3">

                    <input
                      id="registration-consent"
                      type="checkbox"
                      checked={consentAccepted}
                      onChange={e => {
                        setConsentAccepted(e.target.checked)

                        if (e.target.checked) {
                          setErrors(prev => {
                            const updated = { ...prev }
                            delete updated.consentAccepted
                            return updated
                          })

                          setFormError('')
                        }
                      }}
                      className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-primary rounded-sm"
                      required
                    />

                    <div className="text-xs sm:text-sm leading-relaxed text-gray-700">

                      <label
                        htmlFor="registration-consent"
                        className="cursor-pointer"
                      >
                        I confirm that I have read and agree to the{' '}
                      </label>

                      <a
                        href="/terms"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-primary underline underline-offset-4"
                      >
                        Terms of Service
                      </a>

                      {' '}and{' '}

                      <a
                        href="/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-primary underline underline-offset-4"
                      >
                        Privacy Policy
                      </a>.

                    </div>

                  </div>

                  {errors.consentAccepted && (
                    <p className="text-red-500 text-xs mt-3 animate-error">
                      {errors.consentAccepted}
                    </p>
                  )}

                </div>

              </div>
            )}

          </div>

        </fieldset>

        {/* ==========================================
            NAVIGATION
        ========================================== */}

        {/* Step 1 advances automatically. */}

        {step > 0 && (
          <div className="flex items-center gap-3 mt-7 pt-5 border-t border-black/5">

            <button
              type="button"
              onClick={previousStep}
              disabled={loading}
              className="step-button px-4 sm:px-5 py-3.5 rounded-xl border border-black/10 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-black/5 transition disabled:opacity-50"
            >
              <ArrowLeft size={17} />
              Back
            </button>

            {step === 1 ? (

              <button
                type="button"
                onClick={nextStep}
                className="btn-primary flex-1 justify-center !py-4 flex items-center gap-2 step-button"
              >
                Continue
                <ArrowRight size={18} />
              </button>

            ) : (

              <button
                type="submit"
                disabled={loading}
                title={
                  !consentAccepted
                    ? 'Please accept the Terms of Service and Privacy Policy.'
                    : undefined
                }
                className={`btn-primary flex-1 justify-center !py-4 flex items-center gap-2 step-button ${
                  !consentAccepted
                    ? '!bg-gray-300 !text-gray-600 !border-gray-300 opacity-70 cursor-not-allowed'
                    : ''
                }`}
              >

                {loading ? (
                  <>
                    <LoaderCircle
                      size={19}
                      className="animate-spin"
                    />

                    <span>
                      Creating Account...
                    </span>
                  </>
                ) : (
                  <>
                    <span>
                      Complete Registration
                    </span>

                    <CheckCircle2
                      size={18}
                      className="shrink-0"
                    />
                  </>
                )}

              </button>

            )}

          </div>
        )}

      </form>

      {/* FOOTER INFORMATION */}

      <p className="text-center text-xs text-muted mt-5 max-w-sm mx-auto leading-relaxed">
        Your information will be used to create your
        FindOneCampus provider profile.
      </p>

      <AnimationStyles />

    </div>
  )
}

// ==================================================
// REUSABLE STEP HEADING
// ==================================================

function StepHeading({
  eyebrow,
  title,
  description
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <div className="mb-5">

      <p className="text-[10px] sm:text-xs font-bold tracking-[0.17em] uppercase text-primary mb-2">
        {eyebrow}
      </p>

      <h2 className="serif text-2xl md:text-3xl font-bold mb-2 leading-tight">
        {title}
      </h2>

      <p className="text-xs sm:text-sm text-muted leading-relaxed max-w-lg">
        {description}
      </p>

    </div>
  )
}

// ==================================================
// REUSABLE INPUT FIELD
// ==================================================

function InputField({
  name,
  label,
  error,
  children
}: {
  name: string
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="min-w-0">

      <label
        htmlFor={name}
        className="text-xs sm:text-sm font-semibold mb-2 block"
      >
        {label}
      </label>

      {children}

      {error && (
        <p
          role="alert"
          className="text-red-500 text-xs mt-2 animate-error"
        >
          {error}
        </p>
      )}

    </div>
  )
}

// ==================================================
// REUSABLE REVIEW ITEM
// ==================================================

function ReviewItem({
  label,
  value
}: {
  label: string
  value: string
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 text-xs border-b border-black/5 pb-3 last:border-0 last:pb-0">

      <span className="text-muted shrink-0">
        {label}
      </span>

      <span className="font-semibold sm:text-right break-words min-w-0">
        {value}
      </span>

    </div>
  )
}

// ==================================================
// ANIMATION STYLES
// ==================================================

function AnimationStyles() {
  return (
    <style jsx global>{`

      .step-enter-forward {
        animation:
          stepForward 0.4s
          cubic-bezier(0.22, 1, 0.36, 1)
          both;
      }

      .step-enter-backward {
        animation:
          stepBackward 0.4s
          cubic-bezier(0.22, 1, 0.36, 1)
          both;
      }

      .provider-option {
        transition:
          border-color 0.25s ease,
          background-color 0.25s ease,
          transform 0.25s ease,
          box-shadow 0.25s ease;
      }

      .provider-option:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(0,0,0,0.045);
      }

      .provider-option:active {
        transform: scale(0.985);
      }

      .provider-option:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: 3px;
      }

      .step-button {
        transition:
          transform 0.2s ease,
          box-shadow 0.2s ease,
          opacity 0.2s ease;
      }

      .step-button:hover:not(:disabled) {
        transform: translateY(-2px);
      }

      .step-button:active:not(:disabled) {
        transform: scale(0.985);
      }

      .expandable-content {
        display: grid;
        grid-template-rows: 0fr;
        opacity: 0;
        visibility: hidden;
        transition:
          grid-template-rows 0.3s ease,
          opacity 0.25s ease,
          visibility 0.3s;
      }

      .expandable-content.expanded {
        grid-template-rows: 1fr;
        opacity: 1;
        visibility: visible;
      }

      .expandable-content > div {
        min-height: 0;
      }

      .animate-error {
        animation: errorEnter 0.25s ease both;
      }

      .animate-success {
        animation:
          successEnter 0.5s
          cubic-bezier(0.22, 1, 0.36, 1)
          both;
      }

      @keyframes stepForward {

        from {
          opacity: 0;
          transform: translate3d(24px, 0, 0);
        }

        to {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }

      }

      @keyframes stepBackward {

        from {
          opacity: 0;
          transform: translate3d(-24px, 0, 0);
        }

        to {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }

      }

      @keyframes errorEnter {

        from {
          opacity: 0;
          transform: translateY(-4px);
        }

        to {
          opacity: 1;
          transform: translateY(0);
        }

      }

      @keyframes successEnter {

        from {
          opacity: 0;
          transform: translateY(14px) scale(0.99);
        }

        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

      }

      @media (prefers-reduced-motion: reduce) {

        .step-enter-forward,
        .step-enter-backward,
        .animate-error,
        .animate-success {
          animation: none !important;
        }

        .provider-option,
        .step-button,
        .expandable-content {
          transition: none !important;
        }

      }

    `}</style>
  )
}