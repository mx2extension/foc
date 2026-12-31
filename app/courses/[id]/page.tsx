'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

import {
  useParams,
  useRouter,
} from 'next/navigation'

import { supabase } from '@/lib/supabase/client'

import {
  COURSE_FIELDS,
  addCourseToCart,
  coursePrice,
  difficultyStyle,
  useCourseCart,
} from '@/lib/course-cart'

import type { Course } from '@/lib/course-cart'

type CourseDetails = Course & {
  about: string | null
}

export default function AboutCoursePage() {
  const params = useParams<{ id: string }>()
  const courseId = params?.id

  const router = useRouter()
  const { ids } = useCourseCart()

  const [course, setCourse] =
    useState<CourseDetails | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!courseId) return

    let active = true

    async function fetchCourse() {
      setLoading(true)
      setError(false)
      setCourse(null)

      try {
        const { data, error } = await supabase
          .from('courses')
          .select(COURSE_FIELDS + ',about')
          .eq('id', courseId)
          .maybeSingle()

        if (error) throw error

        if (active) {
          const row =
            data as unknown as CourseDetails | null

          setCourse(
            row
              ? { ...row, id: String(row.id) }
              : null
          )
        }
      } catch (error) {
        console.error('Course details:', error)

        if (active) setError(true)
      } finally {
        if (active) setLoading(false)
      }
    }

    void fetchCourse()

    return () => {
      active = false
    }
  }, [courseId])

  function add(checkout = false) {
    if (!course) return

    try {
      addCourseToCart(course.id)

      setNotice('Course added to your cart.')

      if (checkout) {
        router.push('/courses/cart')
      }
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Unable to update your cart.'
      )
    }
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(
        window.location.href
      )

      setNotice('Course link copied.')
    } catch {
      setNotice(
        'Copy the address from your browser.'
      )
    }
  }

  if (loading) {
    return (
      <div
        className="py-32 text-center text-muted"
        role="status"
      >
        Loading course…
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="py-32 text-center text-muted">

        <p>
          {error
            ? 'Unable to load this course.'
            : 'Course not found.'}
        </p>

        <Link
          href="/courses"
          className="inline-block mt-5 text-primary underline"
        >
          Back to courses
        </Link>

      </div>
    )
  }

  const inCart = ids.includes(course.id)

  const free =
    course.price != null &&
    Number(course.price) === 0

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-12 sm:pt-20 lg:pt-32 pb-20">

      {/* NAVIGATION */}

      <div className="flex items-center justify-between gap-3 mb-10">

        <Link
          href="/courses"
          className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary"
        >
          <i
            className="fas fa-arrow-left"
            aria-hidden="true"
          />

          Back to courses
        </Link>

        <Link
          href="/courses/cart"
          className="btn-secondary !py-2.5 !px-4 text-sm"
        >
          <i
            className="fas fa-bag-shopping"
            aria-hidden="true"
          />

          Cart ({ids.length})
        </Link>

      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] gap-8 lg:gap-14 items-start">

        {/* COURSE INFORMATION */}

        <div>

          <div className="section-label mb-4">
            Course details
          </div>

          <h1 className="serif text-4xl sm:text-5xl lg:text-6xl leading-tight tracking-tight">
            {course.title}
          </h1>

          {course.instructor && (
            <p className="text-primary font-medium mt-4">
              By {course.instructor}
            </p>
          )}

          {course.description && (
            <p className="text-muted text-lg leading-relaxed whitespace-pre-line mt-6">
              {course.description}
            </p>
          )}

          {course.image_url && (
            <div className="mt-7 bg-paper rounded-xl p-4 flex justify-center">

              <img
                src={course.image_url}
                alt={course.title}
                decoding="async"
                referrerPolicy="no-referrer"
                className="max-w-full w-auto max-h-[450px] object-contain rounded-lg"
              />

            </div>
          )}

          {/* COURSE FACTS */}

          <div className="grid grid-cols-3 gap-3 py-6 mt-7 border-y border-black/10">

            <div>
              <p className="text-xs text-muted mb-2">
                Level
              </p>

              <p
                className={`
                  inline-block px-2 py-1 rounded-lg
                  text-xs font-medium
                  ${difficultyStyle(course.difficulty)}
                `}
              >
                {course.difficulty || 'All levels'}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted mb-2">
                Duration
              </p>

              <p className="font-medium text-sm">
                {course.duration || 'Not specified'}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted mb-2">
                Lessons
              </p>

              <p className="font-medium text-sm">
                {course.lessons ?? 'Not specified'}
              </p>
            </div>

          </div>

          {/* MOBILE CHECKOUT */}

          <div className="lg:hidden mt-7">
            <div className="premium-card p-5">

              <p className="text-2xl font-semibold text-primary mb-5">
                {coursePrice(course.price)}
              </p>

              <div className="grid sm:grid-cols-2 gap-3">

                {inCart ? (
                  <Link
                    href="/courses/cart"
                    className="btn-secondary justify-center !py-3.5 text-sm"
                  >
                    View cart
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => add()}
                    className="btn-secondary justify-center !py-3.5 text-sm"
                  >
                    <i className="fas fa-cart-plus" />
                    Add to cart
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => add(true)}
                  className="btn-primary justify-center !py-3.5 text-sm"
                >
                  {free
                    ? 'Get free course'
                    : 'Enroll now'}

                  <i className="fas fa-arrow-right text-xs" />
                </button>

              </div>

              {notice && (
                <p className="text-sm text-muted mt-3" role="status">
                  {notice}
                </p>
              )}

              <p className="text-xs text-muted mt-4">
                No account required.
              </p>

            </div>
          </div>

          {/* FULL COURSE DESCRIPTION */}

          {course.about && (
            <section className="mt-10">

              <h2 className="serif text-3xl mb-5">
                About this course
              </h2>

              <div className="text-muted leading-relaxed space-y-4">

                {course.about
                  .split('\n')
                  .filter(Boolean)
                  .map((paragraph, index) => (
                    <p key={index}>
                      {paragraph}
                    </p>
                  ))}

              </div>

            </section>
          )}

          {/* SHARE */}

          <div className="mt-10 border-t border-black/10 pt-6">

            <button
              type="button"
              onClick={share}
              className="inline-flex items-center gap-2 text-sm text-ink hover:text-primary transition"
            >
              <i
                className="fas fa-share-nodes"
                aria-hidden="true"
              />

              Share this course
            </button>

          </div>

        </div>

        {/* DESKTOP CHECKOUT */}

        <aside className="hidden lg:block sticky top-24">

          <div className="premium-card p-7">

            <p className="text-sm text-muted mb-2">
              Course price
            </p>

            <p className="serif text-4xl text-primary mb-6">
              {coursePrice(course.price)}
            </p>

            <div className="space-y-3">

              {inCart ? (
                <Link
                  href="/courses/cart"
                  className="btn-secondary w-full justify-center !py-3.5 text-sm"
                >
                  View cart
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => add()}
                  className="btn-secondary w-full justify-center !py-3.5 text-sm"
                >
                  <i className="fas fa-cart-plus" />

                  Add to cart
                </button>
              )}

              <button
                type="button"
                onClick={() => add(true)}
                className="btn-primary w-full justify-center !py-3.5 text-sm"
              >
                {free
                  ? 'Get free course'
                  : 'Enroll now'}

                <i className="fas fa-arrow-right text-xs" />
              </button>

            </div>

            {notice && (
              <p className="text-sm text-muted mt-3" role="status">
                {notice}
              </p>
            )}

            <div className="border-t border-black/10 pt-5 mt-6">

              <p className="text-sm text-muted leading-relaxed flex gap-2">

                <i
                  className="fas fa-lock text-primary mt-1"
                  aria-hidden="true"
                />

                Course materials are available
                after successful enrolment.

              </p>

              <p className="text-xs text-muted mt-3">
                Guest checkout. No account required.
              </p>

            </div>

          </div>

        </aside>

      </div>

    </main>
  )
}
// FOC_COURSE_COVER_V1
