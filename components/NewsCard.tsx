// components/NewsCard.tsx
'use client'

import React, { useState, useEffect } from 'react'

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
  const [isFavorite, setIsFavorite] = useState(false)
  const [isToggling, setIsToggling] = useState(false)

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

  // Проверяем, есть ли новость в избранном при загрузке
  useEffect(() => {
    const checkIfFavorite = async () => {
      try {
        const response = await fetch('/api/favorites')
        if (response.ok) {
          const data = await response.json()
          const exists = data.favorites.some((fav: any) => fav.link === link)
          setIsFavorite(exists)
        }
      } catch (error) {
        console.error('Ошибка проверки избранного:', error)
      }
    }

    checkIfFavorite()
  }, [link])

  // Переключение избранного
  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (isToggling) return
    setIsToggling(true)

    try {
      if (isFavorite) {
        // Удаляем из избранного
        const response = await fetch(`/api/favorites?link=${encodeURIComponent(link)}`, {
          method: 'DELETE'
        })

        if (response.ok) {
          setIsFavorite(false)
        }
      } else {
        // Добавляем в избранное
        const response = await fetch('/api/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            summary,
            link,
            pubDate,
            sourceName,
            category,
            imageUrl
          })
        })

        if (response.ok) {
          setIsFavorite(true)
        }
      }
    } catch (error) {
      console.error('Ошибка при работе с избранным:', error)
    } finally {
      setIsToggling(false)
    }
  }

  const newsImage = getNewsImage()

  return (
    <div 
      className="rounded-2xl shadow-lg border overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 h-full flex flex-col"
      style={{ 
        backgroundColor: 'var(--bg-card)', 
        borderColor: 'var(--border-light)' 
      }}
    >
      {/* Изображение/иконка сверху */}
      <div 
        className="relative h-48 flex items-center justify-center flex-shrink-0"
        style={{
          background: newsImage.isEmoji 
            ? 'var(--bg-block-alt)' 
            : 'linear-gradient(135deg, var(--bg-block-alt) 0%, var(--bg-block) 100%)'
        }}
      >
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
            <div 
              className="fallback-emoji hidden text-6xl absolute inset-0 flex items-center justify-center" 
              role="img" 
              aria-label={category}
              style={{ backgroundColor: 'var(--bg-block-alt)' }}
            >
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
            <span 
              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
              style={{ 
                backgroundColor: '#8b5cf6', 
                color: 'white' 
              }}
            >
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              AI
            </span>
          )}
          <span 
            className="text-sm font-medium" 
            style={{ color: 'var(--text-subheader)' }}
          >
            {sourceName}
          </span>
          <span style={{ color: 'var(--text-subheader)' }}>•</span>
          <span 
            className="text-sm" 
            style={{ color: 'var(--text-subheader)' }}
          >
            {formatDate(pubDate)}
          </span>
        </div>

        {/* Заголовок */}
        <h3 
          className="text-lg font-bold mb-3 leading-tight flex-shrink-0"
          style={{ color: 'var(--text-header)' }}
        >
          {title}
        </h3>

        {/* Сводка - теперь растягивается без ограничения, но сам текст ограничен 3 предложениями */}
        <div 
          className="text-sm leading-relaxed mb-4 flex-1"
          style={{ color: 'var(--text-default)' }}
        >
          <p>
            {displayedSummary}
          </p>
        </div>

        {/* Нижняя часть - фиксированная */}
        <div 
          className="flex items-center justify-between mt-auto pt-4 border-t flex-shrink-0"
          style={{ borderColor: 'var(--border-light)' }}
        >
          <span 
            className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium"
            style={{ 
              backgroundColor: 'var(--bg-block-alt-card)', 
              color: 'var(--text-default)' 
            }}
          >
            {category}
          </span>

          <div className="flex items-center gap-2">
            {/* Кнопка избранного */}
            <button
              onClick={toggleFavorite}
              disabled={isToggling}
              className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                isToggling ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              style={{
                backgroundColor: isFavorite ? 'rgba(248, 113, 113, 0.1)' : 'var(--bg-block-alt-fav)',
                color: isFavorite ? '#dc2626' : 'var(--text-default)',
                borderColor: 'var(--border-light)'
              }}
              title={isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
            >
              {isToggling ? (
                <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              ) : (
                <svg className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              )}
            </button>

            {/* Кнопка "Открыть" */}
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg hover:opacity-80 transition-colors"
              style={{
                backgroundColor: '#2563eb',
                color: 'white'
              }}
            >
              Открыть
              <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}