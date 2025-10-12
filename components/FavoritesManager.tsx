'use client'

import React, { useState, useEffect } from 'react'

interface FavoriteItem {
  id: string
  title: string
  summary: string
  link: string
  pub_date: string
  source_name: string
  category: string
  image_url?: string
  created_at: string
}

interface FavoritesManagerProps {
  onClose?: () => void
}

export function FavoritesManager({ onClose }: FavoritesManagerProps) {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([])
  const [loading, setLoading] = useState(false)

  const loadFavorites = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/favorites')
      if (response.ok) {
        const data = await response.json()
        setFavorites(data.favorites || [])
      }
    } catch (error) {
      console.error('Ошибка загрузки избранных:', error)
    } finally {
      setLoading(false)
    }
  }

  const removeFavorite = async (id: string) => {
    if (!confirm('Вы уверены, что хотите удалить эту новость из избранного?')) {
      return
    }

    try {
      const response = await fetch(`/api/favorites?id=${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setFavorites(prev => prev.filter(item => item.id !== id))
      }
    } catch (error) {
      console.error('Ошибка удаления из избранного:', error)
    }
  }

  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch {
      return 'Недавно'
    }
  }

  const getCategoryEmoji = (category: string): string => {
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
    return categoryEmojis[category] || '📰'
  }

  useEffect(() => {
    loadFavorites()
  }, [])

  return (
    <div 
      className="rounded-lg shadow-md p-6 space-y-6"
      style={{ backgroundColor: 'var(--bg-block)' }}
    >
      {/* Заголовок */}
      <div className="flex items-center justify-between">
        <h2 
          className="text-xl font-semibold"
          style={{ color: 'var(--text-header)' }}
        >
          Избранные новости ({favorites.length})
        </h2>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-colors hover:opacity-80"
            style={{ 
              color: 'var(--text-subheader)',
              backgroundColor: 'var(--bg-block-alt)' 
            }}
            title="Закрыть"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Список избранных */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2" style={{ color: 'var(--text-subheader)' }}>
              Загрузка избранных...
            </p>
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-8" style={{ color: 'var(--text-subheader)' }}>
            <svg className="mx-auto h-12 w-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <h3 
              className="text-lg font-medium"
              style={{ color: 'var(--text-header)' }}
            >
              Нет избранных новостей
            </h3>
            <p className="mt-1 text-sm">
              Добавляйте интересные новости в избранное, нажимая на кнопку сердечка в карточках новостей
            </p>
          </div>
        ) : (
          favorites.map((item) => (
            <div 
              key={item.id} 
              className="rounded-lg p-4 space-y-3"
              style={{ backgroundColor: 'var(--bg-block-alt)' }}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xl" role="img" aria-label={item.category}>
                      {getCategoryEmoji(item.category)}
                    </span>
                    <span 
                      className="text-sm font-medium"
                      style={{ color: 'var(--text-subheader)' }}
                    >
                      {item.source_name}
                    </span>
                    <span style={{ color: 'var(--text-subheader)' }}>•</span>
                    <span 
                      className="text-sm"
                      style={{ color: 'var(--text-subheader)' }}
                    >
                      {item.category}
                    </span>
                  </div>

                  <h3 
                    className="text-lg font-semibold mb-2 leading-tight"
                    style={{ color: 'var(--text-header)' }}
                  >
                    {item.title}
                  </h3>

                  {item.summary && (
                    <p 
                      className="text-sm mb-3 line-clamp-2"
                      style={{ color: 'var(--text-default)' }}
                    >
                      {item.summary}
                    </p>
                  )}

                  <div className="flex items-center justify-between">
                    <span 
                      className="text-xs"
                      style={{ color: 'var(--text-subheader)' }}
                    >
                      Добавлено: {formatDate(item.created_at)}
                    </span>

                    <div className="flex items-center gap-2">
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-md transition-colors hover:opacity-80"
                        style={{
                          backgroundColor: '#2563eb',
                          color: 'white'
                        }}
                      >
                        Открыть
                        <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>

                      <button
                        onClick={() => removeFavorite(item.id)}
                        className="p-1 rounded transition-colors hover:opacity-80"
                        style={{
                          color: '#dc2626',
                          backgroundColor: 'rgba(248, 113, 113, 0.1)'
                        }}
                        title="Удалить из избранного"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}