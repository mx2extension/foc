'use client'

import { useEffect, useState } from 'react'

const CART_KEY = 'foc_course_cart_v1'
const EVENT = 'foc-course-cart-change'

export const COURSE_FIELDS =
  'id,title,instructor,description,price,difficulty,duration,lessons,image_url'

export interface Course {
  id: string
  title: string
  instructor: string | null
  description: string | null
  price: number
  difficulty: string | null
  duration: string | null
  lessons: string | number | null
  image_url?: string | null
}

export function readCourseCart(): string[] {
  if (typeof window === 'undefined') return []

  try {
    const value = JSON.parse(
      localStorage.getItem(CART_KEY) || '[]'
    )

    return Array.isArray(value)
      ? Array.from(
          new Set<string>(
            value.filter(
              (id): id is string =>
                typeof id === 'string'
            )
          )
        ).slice(0, 30)
      : []
  } catch {
    return []
  }
}

export function writeCourseCart(ids: string[]) {
  const next = Array.from(new Set(ids)).slice(0, 30)

  localStorage.setItem(
    CART_KEY,
    JSON.stringify(next)
  )

  window.dispatchEvent(new Event(EVENT))

  return next
}

export function addCourseToCart(id: string) {
  const current = readCourseCart()

  if (
    !current.includes(id) &&
    current.length >= 30
  ) {
    throw new Error(
      'Your cart can contain up to 30 courses.'
    )
  }

  return writeCourseCart([...current, id])
}

export function removeCourseFromCart(id: string) {
  return writeCourseCart(
    readCourseCart().filter(item => item !== id)
  )
}

export function useCourseCart() {
  const [ids, setIds] = useState<string[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const update = () => setIds(readCourseCart())

    update()
    setReady(true)

    window.addEventListener(EVENT, update)
    window.addEventListener('storage', update)

    return () => {
      window.removeEventListener(EVENT, update)
      window.removeEventListener('storage', update)
    }
  }, [])

  return { ids, ready }
}

export function coursePrice(price: number | string) {
  const value = Number(price)

  if (
    price == null ||
    !Number.isFinite(value) ||
    value < 0
  ) {
    return 'Price unavailable'
  }

  return value === 0
    ? 'Free'
    : new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        maximumFractionDigits: 2,
      }).format(value)
}

export function difficultyStyle(difficulty: string | null) {
  switch (difficulty?.toLowerCase()) {
    case 'beginner':
      return 'bg-emerald-500/10 text-emerald-600'

    case 'intermediate':
      return 'bg-amber-500/10 text-amber-600'

    case 'advanced':
      return 'bg-red-500/10 text-red-600'

    default:
      return 'bg-primary/10 text-primary'
  }
}
// FOC_COURSE_COVER_V1
