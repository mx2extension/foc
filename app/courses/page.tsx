'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

import { supabase } from '@/lib/supabase/client'

import {
  COURSE_FIELDS,
  coursePrice,
  difficultyStyle,
  useCourseCart,
} from '@/lib/course-cart'

import type { Course } from '@/lib/course-cart'

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [query, setQuery] = useState('')
  const [difficulty, setDifficulty] = useState('all')

  const { ids } = useCourseCart()

  useEffect(() => {
    let active = true

    async function fetchCourses() {
      try {
        const rows: Course[] = []
        const limit = 200

        for (
          let offset = 0;
          ;
          offset += limit
        ) {
          const { data, error } = await supabase
            .from('courses')
            .select(COURSE_FIELDS)
            .order('created_at', {
              ascending: false,
            })
            .order('id')
            .range(offset, offset + limit - 1)

          if (error) throw error

          const batch =
            (data ?? []) as unknown as Course[]

          rows.push(
            ...batch.map(course => ({
              ...course,
              id: String(course.id),
            }))
          )

          if (batch.length < limit) break
        }

        if (active) setCourses(rows)
      } catch (error) {
        console.error('Courses error:', error)

        if (active) setError(true)
      } finally {
        if (active) setLoading(false)
      }
    }

    void fetchCourses()

    return () => {
      active = false
    }
  }, [])

  const words = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)

  const displayedCourses = courses.filter(course => {
    const text = [
      course.title,
      course.instructor,
      course.description,
      course.difficulty,
    ]
      .join(' ')
      .toLowerCase()

    const matchesSearch = words.every(
      word => text.includes(word)
    )

    const matchesDifficulty =
      difficulty === 'all' ||
      course.difficulty?.toLowerCase() === difficulty

    return matchesSearch && matchesDifficulty
  })

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-12 sm:pt-20 lg:pt-32 pb-20">

      {/* PAGE HEADING */}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-10">

        <div>
          <div className="section-label mb-4">
            Learn from doers
          </div>

          <h1 className="serif text-[clamp(42px,6vw,72px)] leading-none tracking-tight">
            Explore{' '}
            <span className="serif-italic gradient-text">
              Courses.
            </span>
          </h1>

          <p className="text-muted mt-4 max-w-xl">
            Build practical skills through courses
            taught by professionals and experienced
            practitioners.
          </p>
        </div>

        <Link
          href="/courses/cart"
          className="btn-secondary !py-3 !px-5 self-start sm:self-auto text-sm"
        >
          <i
            className="fas fa-bag-shopping"
            aria-hidden="true"
          />

          Cart

          <span className="bg-primary text-white min-w-6 h-6 px-1 rounded-full flex items-center justify-center text-xs">
            {ids.length}
          </span>
        </Link>

      </div>

      {/* SEARCH AND FILTER */}

      <div className="flex flex-col sm:flex-row gap-3 mb-8">

        <div className="relative flex-1">

          <i
            className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-muted text-sm"
            aria-hidden="true"
          />

          <input
            type="search"
            value={query}
            onChange={e =>
              setQuery(e.target.value)
            }
            placeholder="Search courses or instructors"
            aria-label="Search courses"
            className="w-full bg-white border border-black/10 rounded-xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:border-primary"
          />

        </div>

        <select
          value={difficulty}
          onChange={e =>
            setDifficulty(e.target.value)
          }
          aria-label="Course difficulty"
          className="bg-white border border-black/10 rounded-xl px-4 py-3.5 text-sm text-ink focus:outline-none focus:border-primary"
        >
          <option value="all">All levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">
            Intermediate
          </option>
          <option value="advanced">Advanced</option>
        </select>

      </div>

      {/* COURSE CATALOGUE */}

      {loading ? (
        <p
          className="py-20 text-center text-muted"
          role="status"
        >
          Loading courses…
        </p>
      ) : error ? (
        <p
          className="py-20 text-center text-muted"
          role="alert"
        >
          Unable to load courses. Please refresh.
        </p>
      ) : (
        <>
          <p className="text-sm text-muted mb-5">
            {displayedCourses.length}{' '}
            {displayedCourses.length === 1
              ? 'course'
              : 'courses'}
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">

            {displayedCourses.map(course => (
              <Link
                key={course.id}
                href={`/courses/${course.id}`}
                className="premium-card p-5 sm:p-7 flex flex-col h-full group focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              >

                {course.image_url && (
                  <div className="bg-paper rounded-xl overflow-hidden mb-5 aspect-[4/3] flex items-center justify-center p-3">

                    <img
                      src={course.image_url}
                      alt={course.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />

                  </div>
                )}

                <div className="flex justify-between items-start gap-3 mb-5">

                  {course.difficulty && (
                    <span
                      className={`
                        px-3 py-1 rounded-full
                        text-xs font-medium
                        ${difficultyStyle(
                          course.difficulty
                        )}
                      `}
                    >
                      {course.difficulty}
                    </span>
                  )}

                  <span className="font-semibold text-primary text-sm ml-auto">
                    {coursePrice(course.price)}
                  </span>

                </div>

                <h2 className="serif text-2xl sm:text-3xl leading-tight mb-3 group-hover:text-primary transition">
                  {course.title}
                </h2>

                {course.instructor && (
                  <p className="text-sm text-muted mb-3">
                    By {course.instructor}
                  </p>
                )}

                <p className="text-sm text-muted leading-relaxed line-clamp-3 mb-6 flex-1">
                  {course.description}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted border-t border-black/10 pt-4">

                  {course.duration && (
                    <span className="inline-flex items-center gap-2">
                      <i
                        className="fas fa-clock"
                        aria-hidden="true"
                      />

                      {course.duration}
                    </span>
                  )}

                  {course.lessons != null && (
                    <span className="inline-flex items-center gap-2">
                      <i
                        className="fas fa-graduation-cap"
                        aria-hidden="true"
                      />

                      {course.lessons} lessons
                    </span>
                  )}

                  <i
                    className="fas fa-arrow-up-right-from-square ml-auto text-primary"
                    aria-hidden="true"
                  />

                </div>
              </Link>
            ))}

          </div>

          {displayedCourses.length === 0 && (
            <p className="py-20 text-center text-muted">
              {query || difficulty !== 'all'
                ? 'No courses match your search.'
                : 'No courses available yet.'}
            </p>
          )}
        </>
      )}

    </main>
  )
}
// FOC_COURSE_COVER_V1
