// components/NewsCard.tsx

'use client'

import React from 'react'

interface NewsCardProps {
  title: string
  summary: string
  link: string
  pubDate: string
  sourceName: string
  category: string
  hasSummary: boolean
  imageUrl: string | null
}

export function NewsCard({
  title,
  summary,
  link,
  pubDate,
  sourceName,
  category,
  hasSummary,
  imageUrl
}: NewsCardProps) {
    
  // НОВАЯ ФУНКЦИЯ: Обрезает текст до N предложений (по умолчанию 3)
  const truncateBySentences = (text: string, maxSentences: number = 3): string => {
    if (!text || text.trim() === "") return "Описание недоступно"
    
    // Регулярное выражение для разделения текста на предложения по знакам препинания (. ! ?)
    // и сохранения знака препинания
    const sentences = text.match(/[^.!?]+[.!?]/g) || [text];
    
    if (sentences.length <= maxSentences) {
      return text
    }
    
    // Соединяем только первые maxSentences и добавляем многоточие, если обрезали
    const truncatedText = sentences.slice(0, maxSentences).join(' ').trim();
    
    // Добавляем многоточие только если обрезанный текст не заканчивается точкой
    if (/[.!?]$/.test(truncatedText)) {
      return truncatedText
    }
    
    return truncatedText + '...'
  }
  
  // Применяем обрезку к сводке
  const displayedSummary = truncateBySentences(summary, 3);


  // ИЗМЕНЕННАЯ ФУНКЦИЯ: Улучшенная точность для "N часов назад"
  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString)
      const now = new Date()
      
      const diffTime = now.getTime() - date.getTime()
      
      // Если новость из будущего (ошибка), показываем "только что"
      if (diffTime < 0) return 'только что' 

      const diffMinutes = Math.floor(diffTime / (1000 * 60))
      
      if (diffMinutes < 1) {
        return 'только что'
      } else if (diffMinutes < 60) {
        return `${diffMinutes} мин назад`
      } 
      
      const diffHours = Math.floor(diffMinutes / 60)
      
      if (diffHours < 24) {
        return `${diffHours} ч назад`
      } 
      
      const diffDays = Math.floor(diffHours / 24)
      return `${diffDays} дн назад`

    } catch {
      return 'недавно'
    }
  }

  const getNewsImage = () => {
    if (imageUrl) {
      return { isEmoji: false, src: imageUrl }
    }
    
    // Эмодзи по категориям
    const categoryEmojis: { [key: string]: string } = {
      'Технологии': '💻',
      'Политика': '🏛️',
      'Спорт': '⚽',
      'Экономика': '💰',
      'Наука': '🔬',
      'Культура': '🎭',
      'Общие': '📰',
      'Местные новости': '🏘️'
    }
    
    return {
      isEmoji: true,
      emoji: categoryEmojis[category] || '📰'
    }
  }

  const newsImage = getNewsImage()

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200/50 overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 h-full flex flex-col">
      {/* Изображение/иконка сверху */}
      <div className="relative h-48 bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center flex-shrink-0">
        {newsImage.isEmoji ? (
          <div className="text-6xl" role="img" aria-label={category}>
            {newsImage.emoji}
          </div>
        ) : (
          <>
            <img 
              src={newsImage.src!}
              alt={title}
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement
                target.style.display = 'none'
                const fallback = target.parentElement?.querySelector('.fallback-emoji') as HTMLElement
                if (fallback) {
                  fallback.classList.remove('hidden')
                }
              }}
            />
            <div className="fallback-emoji hidden text-6xl absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100" role="img" aria-label={category}>
              {newsImage.emoji}
            </div>
          </>
        )}
      </div>

      {/* Контент - flex-1 для растягивания */}
      <div className="p-6 flex flex-col flex-1">
        {/* Метаданные */}
        <div className="flex items-center gap-2 mb-3 flex-shrink-0">
          {hasSummary && (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              AI
            </span>
          )}
          <span className="text-sm font-medium text-gray-600">{sourceName}</span>
          <span className="text-gray-400">•</span>
          <span className="text-sm text-gray-500">{formatDate(pubDate)}</span>
        </div>

        {/* Заголовок */}
        <h3 className="text-lg font-bold text-gray-900 mb-3 leading-tight flex-shrink-0">
          {title}
        </h3>

        {/* Сводка - теперь растягивается без ограничения, но сам текст ограничен 3 предложениями */}
        <div className="text-gray-700 text-sm leading-relaxed mb-4 flex-1">
          <p>
            {displayedSummary}
          </p>
        </div>

        {/* Нижняя часть - фиксированная */}
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100 flex-shrink-0">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {category}
          </span>
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
          >
            Открыть
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  )
}