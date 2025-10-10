'use client'

import React, { useState } from 'react'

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
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
      {/* Форма добавления источника */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Добавить новый источник</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Название источника
            </label>
            <input
              type="text"
              value={newSource.name}
              onChange={(e) => setNewSource({ ...newSource, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-500"
              placeholder="Например: РБК"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              URL RSS ленты
            </label>
            <input
              type="url"
              value={newSource.url}
              onChange={(e) => setNewSource({ ...newSource, url: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-500"
              placeholder="https://example.com/rss"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Категория
            </label>
            <select
              value={newSource.category}
              onChange={(e) => setNewSource({ ...newSource, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col justify-end">
            {error && (
              <div className="text-red-600 text-sm mb-2 p-2 bg-red-50 rounded border border-red-200">{error}</div>
            )}
            {adding ? (
              <button
                disabled
                className="px-4 py-2 bg-gray-400 text-white rounded-lg cursor-not-allowed flex items-center justify-center"
              >
                <svg className="animate-spin h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Добавление...
              </button>
            ) : (
              <button
                onClick={addSource}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
              >
                <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Добавить источник
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Кнопка сохранения изменений */}
      {hasUnsavedChanges && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <svg className="h-5 w-5 text-yellow-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <span className="text-yellow-800">У вас есть несохраненные изменения</span>
            </div>
            <button
              onClick={saveChanges}
              disabled={saving}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-green-400 transition-colors flex items-center"
            >
              {saving ? (
                <>
                  <svg className="animate-spin h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Сохранение...
                </>
              ) : (
                <>
                  <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Сохранить изменения
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Список существующих источников */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Источники ({sources.length})
        </h3>
        
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <div>Загрузка источников...</div>
          </div>
        ) : sources.length === 0 ? (
          <div className="text-center py-8">
            <svg className="h-12 w-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9.5a2.5 2.5 0 00-2.5-2.5H15" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Источники не найдены</h3>
            <p className="text-gray-500">Добавьте первый источник новостей</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sources.map((source) => (
              <div 
                key={source.id} 
                className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start mb-3">
                  {/* Простой индикатор слева от названия */}
                  <div className={`w-3 h-3 rounded-full mr-3 mt-1 flex-shrink-0 ${
                    source.enabled ? 'bg-green-500' : 'bg-gray-400'
                  }`} />
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 truncate">
                      {source.name}
                    </h4>
                  </div>
                  
                  {/* Кнопки управления */}
                  <div className="flex items-center space-x-2">
                    {/* Переключатель */}
                    <button
                      onClick={() => toggleSource(source.id, source.enabled)}
                      className={`flex-shrink-0 relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                        source.enabled ? 'bg-green-600' : 'bg-gray-200'
                      }`}
                      role="switch"
                      aria-checked={source.enabled}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          source.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                    
                    {/* Кнопка удаления */}
                    <button
                      onClick={() => deleteSource(source.id)}
                      className="flex-shrink-0 p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                      title="Удалить источник"
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center flex-wrap gap-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      source.enabled 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {source.enabled ? '● Включен' : '○ Отключен'}
                    </span>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {source.category}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-500 break-all">
                    {source.url}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}