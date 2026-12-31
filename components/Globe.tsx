'use client'

import { useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase/client'

type GlobePoint = {
  x: number
  y: number
  z: number
  highlight: boolean
}

export default function Globe() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [countryCount, setCountryCount] = useState(0)
  const [searcherCount, setSearcherCount] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function fetchGlobeStats() {
      try {
        const [providersRes, booksRes, coursesRes] = await Promise.all([
          supabase.from('providers').select('country').eq('is_approved', true),
          supabase.from('books').select('*', { count: 'exact', head: true }),
          supabase.from('courses').select('*', { count: 'exact', head: true }),
        ])

        if (providersRes.error) throw providersRes.error
        if (booksRes.error) throw booksRes.error
        if (coursesRes.error) throw coursesRes.error

        const providers = providersRes.data || []
        const uniqueCountries = new Set(
          providers.map(p => p.country).filter(Boolean)
        ).size
        const booksCount = booksRes.count || 0
        const coursesCount = coursesRes.count || 0

        // Existing estimated activity formula, not a live visitor count.
        const estimatedSearchers =
          providers.length * 45 + booksCount * 12 + coursesCount * 18 + 350

        if (!cancelled) {
          setCountryCount(uniqueCountries)
          setSearcherCount(estimatedSearchers)
        }
      } catch (err) {
        console.error('Error fetching globe stats:', err)
      }
    }

    fetchGlobeStats()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const compact = window.matchMedia('(max-width: 767px)')
    let isVisible = false
    let disposed = false
    let animationId: number | null = null
    let lastFrame = 0
    let globeRotation = 0
    let xOffset = 0
    let globePoints: GlobePoint[] = []
    let texture: HTMLCanvasElement | null = null

    const generatePoints = () => {
      const count = compact.matches ? 180 : 350
      const phi = Math.PI * (3 - Math.sqrt(5))

      globePoints = Array.from({ length: count }, (_, i) => {
        const y = 1 - (i / (count - 1)) * 2
        const radius = Math.sqrt(Math.max(0, 1 - y * y))
        const theta = phi * i

        return {
          x: Math.cos(theta) * radius,
          y,
          z: Math.sin(theta) * radius,
          highlight: i % 13 === 0,
        }
      })
    }

    const draw = (elapsed = 0) => {
      const width = canvas.width
      const height = canvas.height
      if (!width || !height) return

      const cx = width / 2
      const cy = height / 2
      const r = Math.min(width, height) * 0.42
      if (r <= 0) return

      // Frame-rate-independent motion.
      const frameScale = elapsed / (1000 / 60)
      globeRotation = (globeRotation + 0.0025 * frameScale) % (Math.PI * 2)
      xOffset = (xOffset + 0.15 * frameScale) % (r * 4)

      ctx.clearRect(0, 0, width, height)

      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.1)
      gradient.addColorStop(0, 'rgba(193, 18, 31, 0.06)')
      gradient.addColorStop(0.7, 'rgba(212, 160, 23, 0.04)')
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(cx, cy, r * 1.1, 0, Math.PI * 2)
      ctx.fill()

      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.clip()

      ctx.fillStyle = '#111318'
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2)

      // Use a smaller pre-rendered map instead of rescaling the original photo each frame.
      if (texture) {
        const mapWidth = r * 4
        const mapHeight = r * 2
        const drawX = cx - r - xOffset

        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        ctx.globalAlpha = 0.35
        ctx.drawImage(texture, drawX, cy - r, mapWidth, mapHeight)
        ctx.drawImage(texture, drawX + mapWidth, cy - r, mapWidth, mapHeight)
        ctx.restore()
      }

      // Compute rotation once per frame. No per-frame array allocation or sorting.
      const cos = Math.cos(globeRotation)
      const sin = Math.sin(globeRotation)

      for (const point of globePoints) {
        const x = point.x * cos - point.z * sin
        const z = point.x * sin + point.z * cos

        // Only render the visible hemisphere.
        if (z < 0) continue

        const depth = (z + 1) / 2
        const opacity = depth * 0.85 + 0.15
        const size = depth * 1.8 + 0.5
        const px = cx + x * r
        const py = cy + point.y * r

        if (point.highlight) {
          ctx.fillStyle = 'rgba(193, 18, 31, 0.20)'
          ctx.beginPath()
          ctx.arc(px, py, size * 2.8, 0, Math.PI * 2)
          ctx.fill()

          ctx.fillStyle = 'rgba(212, 160, 23, ' + opacity + ')'
          ctx.beginPath()
          ctx.arc(px, py, size * 1.6, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, ' + opacity * 0.5 + ')'
          ctx.beginPath()
          ctx.arc(px, py, size, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      const sphereGrad = ctx.createRadialGradient(
        cx - r * 0.35, cy - r * 0.35, r * 0.05, cx, cy, r
      )
      sphereGrad.addColorStop(0, 'rgba(255, 255, 255, 0.12)')
      sphereGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.1)')
      sphereGrad.addColorStop(1, 'rgba(0, 0, 0, 0.85)')
      ctx.fillStyle = sphereGrad
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
      ctx.restore()

      ctx.strokeStyle = 'rgba(26, 26, 26, 0.08)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.stroke()

      ctx.strokeStyle = 'rgba(193, 18, 31, 0.12)'
      ctx.setLineDash([2, 6])
      ctx.beginPath()
      ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
    }

    const stop = () => {
      if (animationId !== null) {
        window.cancelAnimationFrame(animationId)
        animationId = null
      }
      lastFrame = 0
    }

    const canAnimate = () =>
      !disposed && isVisible && !document.hidden && !motion.matches

    const animate = (now: number) => {
      animationId = null
      if (!canAnimate()) {
        lastFrame = 0
        return
      }

      // 24 FPS on mobile, 30 FPS on desktop.
      const interval = 1000 / (compact.matches ? 24 : 30)
      if (!lastFrame) {
        lastFrame = now
      } else if (now - lastFrame >= interval - 1) {
        const elapsed = Math.min(now - lastFrame, 100)
        lastFrame = now
        draw(elapsed)
      }

      animationId = window.requestAnimationFrame(animate)
    }

    const syncAnimation = () => {
      if (disposed || !isVisible || document.hidden) {
        stop()
        return
      }

      if (motion.matches) {
        stop()
        draw()
        return
      }

      if (animationId === null) {
        draw()
        animationId = window.requestAnimationFrame(animate)
      }
    }

    const resize = () => {
      const width = Math.round(canvas.clientWidth)
      const height = Math.round(canvas.clientHeight)

      if (width > 0 && height > 0 &&
          (canvas.width !== width || canvas.height !== height)) {
        canvas.width = width
        canvas.height = height
        xOffset = 0
        if (isVisible && !document.hidden) draw()
      }
    }

    const handleViewportChange = () => {
      generatePoints()
      resize()
      syncAnimation()
    }

    generatePoints()
    resize()

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (disposed) return
      const map = document.createElement('canvas')
      map.width = 1120
      map.height = 560
      const mapContext = map.getContext('2d')

      if (mapContext) {
        mapContext.drawImage(img, 0, 0, map.width, map.height)
        texture = map
      }

      if (isVisible && !document.hidden) draw()
    }
    img.src = 'https://res.cloudinary.com/drnrbfltr/image/upload/v1783840785/file_skcq8t.jpg'

    // Stop all canvas animation the moment the globe leaves the viewport.
    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(entries => {
          isVisible = entries.some(entry => entry.isIntersecting)
          syncAnimation()
        }, { threshold: 0 })
      : null

    const fallbackVisibility = () => {
      const bounds = canvas.getBoundingClientRect()
      const visible = bounds.bottom > 0 && bounds.top < window.innerHeight
      if (visible !== isVisible) {
        isVisible = visible
        syncAnimation()
      }
    }

    if (observer) {
      observer.observe(canvas)
    } else {
      fallbackVisibility()
      window.addEventListener('scroll', fallbackVisibility, { passive: true })
    }

    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(resize)
      : null
    resizeObserver?.observe(canvas)

    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('visibilitychange', syncAnimation)
    motion.addEventListener('change', syncAnimation)
    compact.addEventListener('change', handleViewportChange)

    return () => {
      disposed = true
      stop()
      observer?.disconnect()
      resizeObserver?.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', fallbackVisibility)
      document.removeEventListener('visibilitychange', syncAnimation)
      motion.removeEventListener('change', syncAnimation)
      compact.removeEventListener('change', handleViewportChange)
      img.onload = null
      texture = null
    }
  }, [])

  return (
    <div className="relative w-full aspect-square max-w-[560px] mx-auto">
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        aria-hidden="true"
      />

      <div className="absolute -bottom-4 -left-4 glass rounded-2xl p-5 shadow-xl">
        <div className="text-3xl serif gradient-text">{countryCount}</div>
        <div className="text-xs text-muted">countries represented</div>
      </div>

      <div className="absolute -top-4 -right-4 glass rounded-2xl p-5 shadow-xl">
        <div className="text-3xl serif gradient-text">
          {searcherCount > 1000
            ? `${(searcherCount / 1000).toFixed(1)}k+`
            : searcherCount}
        </div>
        <div className="text-xs text-muted">estimated search activity</div>
      </div>
    </div>
  )
}
