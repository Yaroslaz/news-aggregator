'use client'

import React, { useState } from 'react'
import { ThemeToggle } from '../app/ThemeToggle'
import { FavoritesManager } from './FavoritesManager'

interface Source {
  id: string
  name: string
  url: string
  category: string
  enabled: boolean
}

interface SourceManagerProps {
  onSourceAdded?: () => void
}

export function SourceManager({ onSourceAdded }: SourceManagerProps) {
  const [sources, setSources] = useState<Source[]>([])
  const [loading, setLoading] = useState(false)
  const [adding, setAdding] = useState(false)
  const [saving, setSaving] = useState(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [activeTab, setActiveTab] = useState<'sources' | 'favorites'>('sources')
  const [newSource, setNewSource] = useState({
    name: '',
    url: '',
    category: 'Общие'
  })
  const [error, setError] = useState<string | null>(null)

  const categories = [
    'Технологии', 'Политика', 'Спорт', 'Экономика',
    'Наука', 'Культура', 'Общие', 'Местные новости'
  ]

  const loadSources = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/sources')
      if (response.ok) {
        const data = await response.json()
        setSources(data.sources || [])
        setHasUnsavedChanges(false)
      }
    } catch (err) {
      console.error('Ошибка загрузки источников:', err)
    } finally {
      setLoading(false)
    }
  }

  const addSource = async () => {
    if (!newSource.name.trim() || !newSource.url.trim()) {
      setError('Заполните все поля')
      return
    }

    setAdding(true)
    setError(null)
    try {
      const response = await fetch('/api/sources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSource)
      })

      if (response.ok) {
        await loadSources()
        setNewSource({ name: '', url: '', category: 'Общие' })
        onSourceAdded?.()
      } else {
        const data = await response.json()
        setError(data.error || 'Ошибка добавления источника')
      }
    } catch (err) {
      setError('Ошибка сети')
    } finally {
      setAdding(false)
    }
  }

  const toggleSource = (sourceId: string, currentEnabled: boolean) => {
    setSources(prev =>
      prev.map(source =>
        source.id === sourceId
          ? { ...source, enabled: !currentEnabled }
          : source
      )
    )
    setHasUnsavedChanges(true)
  }

  const deleteSource = async (sourceId: string) => {
    if (!confirm('Вы уверены, что хотите удалить этот источник?')) {
      return
    }

    try {
      const response = await fetch(`/api/sources/${sourceId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setSources(prev => prev.filter(source => source.id !== sourceId))
        setHasUnsavedChanges(false)
        onSourceAdded?.() // Перезагрузить новости
      }
    } catch (err) {
      console.error('Ошибка удаления источника:', err)
    }
  }

  const saveChanges = async () => {
    setSaving(true)
    try {
      // Отправляем обновления для всех источников
      const promises = sources.map(source =>
        fetch(`/api/sources/${source.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ enabled: source.enabled })
        })
      )

      await Promise.all(promises)
      setHasUnsavedChanges(false)
      onSourceAdded?.() // Перезагрузить новости с новыми источниками
    } catch (err) {
      console.error('Ошибка сохранения изменений:', err)
    } finally {
      setSaving(false)
    }
  }

  React.useEffect(() => {
    loadSources()
  }, [])

  return (
    <div 
      className="rounded-lg shadow-md p-6 space-y-6"
      style={{ backgroundColor: 'var(--bg-block)' }}
    >
      {/* Заголовок с вкладками и кнопкой переключения темы */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-1">
          <button
            onClick={() => setActiveTab('sources')}
            className="px-4 py-2 text-sm font-medium rounded-lg transition-colors"
            style={{
              backgroundColor: activeTab === 'sources' ? '#3b82f6' : 'transparent',
              color: activeTab === 'sources' ? 'white' : 'var(--text-default)'
            }}
          >
            <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            Источники ({sources.length})
          </button>
          <button
            onClick={() => setActiveTab('favorites')}
            className="px-4 py-2 text-sm font-medium rounded-lg transition-colors"
            style={{
              backgroundColor: activeTab === 'favorites' ? '#3b82f6' : 'transparent',
              color: activeTab === 'favorites' ? 'white' : 'var(--text-default)'
            }}
          >
            <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            Избранные
          </button>
        </div>
        <ThemeToggle />
      </div>

      {/* Контент вкладок */}
      {activeTab === 'sources' ? (
        <div className="space-y-6">
          {/* Форма добавления источника */}
          <div 
            className="rounded-lg p-4"
            style={{ backgroundColor: 'var(--bg-block-alt)' }}
          >
            <h3 
              className="text-lg font-medium mb-4"
              style={{ color: 'var(--text-header)' }}
            >
              Добавить новый источник
            </h3>

            <div className="space-y-4">
              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: 'var(--text-default)' }}
                >
                  Название источника
                </label>
                <input
                  type="text"
                  value={newSource.name}
                  onChange={(e) => setNewSource({ ...newSource, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  style={{
                    backgroundColor: 'var(--bg-block)',
                    color: 'var(--text-default)',
                    borderColor: 'var(--border-color)'
                  }}
                  placeholder="Например: РБК"
                />
              </div>

              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: 'var(--text-default)' }}
                >
                  URL RSS ленты
                </label>
                <input
                  type="url"
                  value={newSource.url}
                  onChange={(e) => setNewSource({ ...newSource, url: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  style={{
                    backgroundColor: 'var(--bg-block)',
                    color: 'var(--text-default)',
                    borderColor: 'var(--border-color)'
                  }}
                  placeholder="https://example.com/rss"
                />
              </div>

              <div>
                <label 
                  className="block text-sm font-medium mb-1"
                  style={{ color: 'var(--text-default)' }}
                >
                  Категория
                </label>
                <select
                  value={newSource.category}
                  onChange={(e) => setNewSource({ ...newSource, category: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  style={{
                    backgroundColor: 'var(--bg-block)',
                    color: 'var(--text-default)',
                    borderColor: 'var(--border-color)'
                  }}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {error && (
                <div 
                  className="border px-4 py-3 rounded-lg"
                  style={{
                    backgroundColor: 'rgba(248, 113, 113, 0.1)',
                    color: '#dc2626',
                    borderColor: 'rgba(248, 113, 113, 0.3)'
                  }}
                >
                  {error}
                </div>
              )}

              <button
                onClick={addSource}
                disabled={adding}
                className="w-full font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
                style={{
                  backgroundColor: '#2563eb',
                  color: 'white'
                }}
              >
                {adding ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Добавление...
                  </>
                ) : (
                  'Добавить источник'
                )}
              </button>
            </div>
          </div>

          {/* Кнопка сохранения изменений */}
          {hasUnsavedChanges && (
            <div 
              className="border rounded-lg p-4"
              style={{
                backgroundColor: 'rgba(251, 191, 36, 0.1)',
                borderColor: 'rgba(251, 191, 36, 0.3)'
              }}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium" style={{ color: '#d97706' }}>
                  У вас есть несохраненные изменения
                </span>
                <button
                  onClick={saveChanges}
                  disabled={saving}
                  className="font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
                  style={{
                    backgroundColor: '#d97706',
                    color: 'white'
                  }}
                >
                  {saving ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Сохранение...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Сохранить изменения
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Список источников */}
          <div>
            {loading ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-2" style={{ color: 'var(--text-subheader)' }}>
                  Загрузка источников...
                </p>
              </div>
            ) : sources.length === 0 ? (
              <div className="text-center py-8" style={{ color: 'var(--text-subheader)' }}>
                <svg className="mx-auto h-12 w-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
                <h3 className="text-sm font-medium" style={{ color: 'var(--text-header)' }}>
                  Источники не найдены
                </h3>
                <p className="mt-1 text-sm">Добавьте первый источник новостей</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sources.map((source) => (
                  <div 
                    key={source.id} 
                    className="flex items-center justify-between p-4 rounded-lg"
                    style={{ backgroundColor: 'var(--bg-block-alt)' }}
                  >
                    <div className="flex items-center space-x-3 flex-1 min-w-0">
                      <div 
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: source.enabled ? '#10b981' : 'var(--text-subheader)' }}
                      ></div>
                      <div className="flex-1 min-w-0">
                        <h4 
                          className="text-sm font-medium truncate"
                          style={{ color: 'var(--text-header)' }}
                        >
                          {source.name}
                        </h4>
                        <div className="mt-1 text-xs space-y-1" style={{ color: 'var(--text-subheader)' }}>
                          <div className="flex items-center space-x-2">
                            <span style={{ color: source.enabled ? '#10b981' : 'var(--text-subheader)' }}>
                              {source.enabled ? '● Включен' : '○ Отключен'}
                            </span>
                            <span>•</span>
                            <span>{source.category}</span>
                          </div>
                          <div className="truncate max-w-xs" title={source.url}>
                            {source.url}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleSource(source.id, source.enabled)}
                        className="flex-shrink-0 relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        style={{
                          backgroundColor: source.enabled ? '#10b981' : '#6b7280'
                        }}
                        role="switch"
                        aria-checked={source.enabled}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            source.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>

                      <button
                        onClick={() => deleteSource(source.id)}
                        className="flex-shrink-0 p-1 rounded transition-colors"
                        style={{ 
                          color: '#dc2626',
                          backgroundColor: 'rgba(248, 113, 113, 0.1)' 
                        }}
                        title="Удалить источник"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <FavoritesManager />
      )}
    </div>
  )
}