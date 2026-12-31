'use client'

import { useRef, useState } from 'react'

type Props = {
  url: string
  title: string
  className?: string
  label?: string
}

function pdfFilename(title: string) {
  const safe = title
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\.pdf$/i, '')
    .slice(0, 120)
    .replace(/[. ]+$/, '')

  return `${safe || 'FindOneCampus-material'}.pdf`
}

export default function PdfDownloadButton({
  url,
  title,
  className = 'btn-primary !py-2.5 !px-4 text-sm',
  label = 'Get file',
}: Props) {
  const [downloading, setDownloading] = useState(false)
  const [message, setMessage] = useState('')
  const [failed, setFailed] = useState(false)

  const inFlight = useRef(false)

  async function download() {
    if (inFlight.current) return

    inFlight.current = true
    setDownloading(true)
    setMessage('')
    setFailed(false)

    let objectUrl: string | null = null

    try {
      const source = new URL(url)

      if (source.protocol !== 'https:') {
        throw new Error('Invalid download URL.')
      }

      const response = await fetch(source.href, {
        credentials: 'omit',
      })

      if (!response.ok) {
        throw new Error('The file is unavailable.')
      }

      const file = await response.blob()

      const header = await file.slice(0, 1024).text()

      if (!header.includes('%PDF-')) {
        throw new Error('The file could not be read as a PDF.')
      }

      const pdf =
        file.type === 'application/pdf'
          ? file
          : new Blob([file], {
              type: 'application/pdf',
            })

      objectUrl = URL.createObjectURL(pdf)

      const link = document.createElement('a')

      link.href = objectUrl
      link.download = pdfFilename(title)
      link.style.display = 'none'

      document.body.appendChild(link)

      try {
        link.click()
      } finally {
        link.remove()
      }

      setMessage(
        'Download requested. Check your browser downloads.'
      )
    } catch (error) {
      console.error(
        'PDF download failed:',
        error instanceof Error
          ? error.message
          : 'Unknown error'
      )

      setFailed(true)

      setMessage(
        'Unable to download the PDF. Please try again or contact support.'
      )
    } finally {
      if (objectUrl) {
        const localUrl = objectUrl

        window.setTimeout(() => {
          URL.revokeObjectURL(localUrl)
        }, 60_000)
      }

      inFlight.current = false
      setDownloading(false)
    }
  }

  return (
    <div className="max-w-full space-y-2">

      <button
        type="button"
        className={`${className} disabled:opacity-60`}
        disabled={downloading}
        onClick={() => void download()}
      >
        <i
          aria-hidden="true"
          className={
            downloading
              ? 'fas fa-spinner fa-spin'
              : 'fas fa-download'
          }
        />

        {downloading ? 'Downloading…' : label}
      </button>

      {message && (
        <p
          role={failed ? 'alert' : 'status'}
          className={`text-xs max-w-xs ${
            failed ? 'text-red-600' : 'text-muted'
          }`}
        >
          {message}
        </p>
      )}

    </div>
  )
}