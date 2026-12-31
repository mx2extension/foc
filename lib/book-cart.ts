'use client'

import { useEffect, useState } from 'react'

const CART_KEY = 'foc_book_cart_v1'
const EVENT = 'foc-book-cart-change'

export const BOOK_FIELDS =
  'id,title,author,description,price,cover_config'

export interface Book {
  id: string
  title: string
  author: string | null
  description: string | null
  price: number

  cover_config: {
    image_url?: string
    bg?: string
    label?: string
    sub?: string
  } | null
}

export function readBookCart(): string[] {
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

export function writeBookCart(ids: string[]) {
  const next = Array.from(
    new Set(ids)
  ).slice(0, 30)

  localStorage.setItem(
    CART_KEY,
    JSON.stringify(next)
  )

  window.dispatchEvent(new Event(EVENT))

  return next
}

export function addBookToCart(id: string) {
  const current = readBookCart()

  if (!current.includes(id) && current.length >= 30) {
    throw new Error(
      'Your cart can contain up to 30 different books.'
    )
  }

  return writeBookCart([...current, id])
}

export function removeBookFromCart(id: string) {
  return writeBookCart(
    readBookCart().filter(item => item !== id)
  )
}

export function useBookCart() {
  const [ids, setIds] = useState<string[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const update = () => setIds(readBookCart())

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

export function bookPrice(price: number | string) {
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