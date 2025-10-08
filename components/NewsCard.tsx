import React from 'react'

interface NewsCardProps {
  title: string
  summary: string
  link: string
  pubDate: string
  sourceName: string
  category: string
  hasSummary?: boolean
  imageUrl?: string | null
}

export function NewsCard({
  title,
  summary,
  link,
  pubDate,
  sourceName,
  category,
  hasSummary = false,
  imageUrl
}: NewsCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes} мин назад`
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60)
      return `${hours} ч назад`
    } else {
      return date.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  }

  const getCategoryColor = (cat: string) => {
    const colors = {
      'Политика': 'bg-red-100 text-red-800',
      'Экономика': 'bg-green-100 text-green-800',
      'Технологии': 'bg-blue-100 text-blue-800',
      'Спорт': 'bg-orange-100 text-orange-800',
      'Культура': 'bg-purple-100 text-purple-800',
      'Наука': 'bg-cyan-100 text-cyan-800',
      'Общество': 'bg-gray-100 text-gray-800',
    }
    return colors[cat as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  // Получаем изображение или эмодзи
  const getNewsImage = () => {
    if (imageUrl) {
      return { isEmoji: false, url: imageUrl, emoji: '📰' }
    }
    
    const categoryEmojis = {
      'Политика': '🏛️',
      'Экономика': '📈', 
      'Технологии': '💻',
      'Спорт': '⚽',
      'Культура': '🎭',
      'Наука': '🔬',
      'Общество': '👥',
    }
    
    return { 
      isEmoji: true, 
      emoji: categoryEmojis[category as keyof typeof categoryEmojis] || '📰'
    }
  }

  const newsImage = getNewsImage()

  return (
    <article className="bg-white/90 backdrop-blur-sm rounded-xl shadow-md border border-gray-200/60 overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-[1.02] group">
      <div className="p-6 flex flex-col h-full">
        <div className="flex-shrink-0 mb-4">
          {/* Изображение/иконка сверху */}
          {newsImage.isEmoji ? (
            <div className="w-full h-32 flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg mb-4">
              <span className="text-4xl">{newsImage.emoji}</span>
            </div>
          ) : (
            <>
              <img
                src={newsImage.url}
                alt={title}
                className="w-full h-32 object-cover rounded-lg mb-4"
                loading="lazy"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.style.display = 'none'
                  const fallback = target.parentElement?.querySelector('.fallback-emoji') as HTMLElement
                  if (fallback) {
                    fallback.classList.remove('hidden')
                  }
                }}
              />
              <div className="w-full h-32 items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg mb-4 fallback-emoji hidden">
                <span className="text-4xl">{newsImage.emoji}</span>
              </div>
            </>
          )}

          {/* Метаданные */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              {hasSummary && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                  <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  AI
                </span>
              )}
              <span className="text-sm text-blue-600 font-medium hover:text-blue-800 transition-colors">
                {sourceName}
              </span>
            </div>
            <time className="text-sm text-gray-500">{formatDate(pubDate)}</time>
          </div>
        </div>

        {/* Контент - растягивается */}
        <div className="flex-1 flex flex-col">
          {/* Заголовок - фиксированная высота */}
          <h3 className="text-lg font-semibold text-gray-900 mb-3 leading-tight group-hover:text-blue-700 transition-colors">
            {title}
          </h3>

          {/* КРИТИЧНО: Сводка БЕЗ ограничений по высоте */}
          <div className="flex-1 mb-4">
            <p className="text-gray-700 leading-relaxed text-sm">
              {summary}
            </p>
          </div>
        </div>

        {/* Нижняя часть - фиксированная */}
        <div className="flex-shrink-0 flex items-center justify-between pt-4 border-t border-gray-100">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(category)}`}>
            {category}
          </span>
          
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-sm font-medium rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-sm hover:shadow-md group/button"
          >
            <span className="group-hover/button:translate-x-1 transition-transform duration-200">Открыть</span>
            <svg className="ml-2 w-4 h-4 group-hover/button:translate-x-1 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      </div>
    </article>
  )
}