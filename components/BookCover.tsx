import type { Book } from '@/lib/book-cart'

export default function BookCover({
  book,
  large = false,
}: {
  book: Book
  large?: boolean
}) {
  const cover = book.cover_config

  return (
    <div
      className={`
        relative aspect-[3/4] w-full
        overflow-hidden rounded-lg shadow-md
        flex flex-col justify-between text-white
        ${large ? 'p-6 sm:p-8' : 'p-3 sm:p-5'}
      `}
      style={
        cover?.image_url
          ? {
              backgroundImage: `url(${cover.image_url})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : {
              background:
                cover?.bg ||
                'linear-gradient(135deg, #1A1A1A, #C1121F)',
            }
      }
      role="img"
      aria-label={`Cover of ${book.title}`}
    >
      {!cover?.image_url && (
        <>
          <span className="text-[9px] sm:text-xs tracking-[0.2em] opacity-80">
            {cover?.label || 'FOC PRESS'}
          </span>

          <div>
            <div
              className={`
                serif leading-tight mb-2
                ${
                  large
                    ? 'text-3xl sm:text-4xl'
                    : 'text-lg sm:text-2xl'
                }
              `}
            >
              {book.title}
            </div>

            <p className="text-xs opacity-80 italic">
              {cover?.sub || 'Book'}
            </p>

            {book.author && (
              <p className="text-xs mt-3 opacity-90">
                by {book.author}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  )
}