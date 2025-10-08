'use client'

import { useState, useEffect } from 'react'
import type { NewsSource } from '@/types/news'

interface SourceManagerProps {
  onSourceAdded?: () => void
}

export function SourceManager({ onSourceAdded }: SourceManagerProps) {
  const [sources, setSources] = useState<NewsSource[]>([])
  const [loading, setLoading] = useState(true)
  const [newSource, setNewSource] = useState({ name: '', url: '', category: '' })
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Загрузка источников
  const fetchSources = async () => {
    try {
      const response = await fetch('/api/sources')
      const data = await response.json()
      setSources(data.sources || [])
      setError(null)
    } catch (err) {
      console.error('Ошибка загрузки источников:', err)
      setError('Ошибка загрузки источников')
    } finally {
      setLoading(false)
    }
  }

  // Добавление нового источника
  const addSource = async () => {
    if (!newSource.name.trim() || !newSource.url.trim()) {
      setError('Заполните название и URL')
      return
    }

    try {
      new URL(newSource.url)
    } catch {
      setError('Неверный формат URL')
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

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Ошибка добавления')
      }

      setSources(prev => [data.source, ...prev])
      setNewSource({ name: '', url: '', category: '' })
      onSourceAdded?.()

    } catch (err: any) {
      setError(err.message || 'Ошибка добавления источника')
    } finally {
      setAdding(false)
    }
  }

  useEffect(() => {
    fetchSources()
  }, [])

  return (
    <div className="space-y-8">
      {/* Заголовок */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-gray-600 to-gray-700 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Управление источниками</h3>
            <p className="text-gray-600 text-sm">Добавляйте и настраивайте RSS-источники новостей</p>
          </div>
        </div>
        <div className="text-sm text-gray-500 bg-gray-100 px-3 py-2 rounded-lg">
          Всего: {sources.length}
        </div>
      </div>

      {/* Форма добавления */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100/50 rounded-2xl p-6 border border-gray-200">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <h4 className="font-bold text-gray-900">Добавить новый источник</h4>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Название источника</label>
            <input
              type="text"
              placeholder="РИА Новости"
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              value={newSource.name}
              onChange={(e) => setNewSource(prev => ({ ...prev, name: e.target.value }))}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">RSS URL</label>
            <input
              type="url"
              placeholder="https://example.com/feed.xml"
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              value={newSource.url}
              onChange={(e) => setNewSource(prev => ({ ...prev, url: e.target.value }))}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Категория</label>
            <select
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              value={newSource.category}
              onChange={(e) => setNewSource(prev => ({ ...prev, category: e.target.value }))}
            >
              <option value="">Выберите категорию</option>
              <option value="Общие">Общие</option>
              <option value="Технологии">Технологии</option>
              <option value="Экономика">Экономика</option>
              <option value="Политика">Политика</option>
              <option value="Спорт">Спорт</option>
              <option value="Культура">Культура</option>
              <option value="Наука">Наука</option>
            </select>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0">
          {error && (
            <div className="flex items-center space-x-2 text-red-600 bg-red-50 px-4 py-2 rounded-lg">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm font-medium">{error}</span>
            </div>
          )}
          <div className="flex-1" />
          <button
            onClick={addSource}
            disabled={adding}
            className="px-8 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium shadow-lg hover:shadow-green-500/25 flex items-center space-x-2"
          >
            <svg className={`w-4 h-4 ${adding ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            <span>{adding ? 'Добавление...' : 'Добавить источник'}</span>
          </button>
        </div>
      </div>

      {/* Список источников */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center space-x-3">
            <svg className="animate-spin w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span className="text-gray-600">Загружаем источники...</span>
          </div>
        </div>
      ) : sources.length === 0 ? (
        <div className="text-center py-12 bg-gray-50/50 rounded-2xl border-2 border-dashed border-gray-300">
          <div className="text-5xl mb-4">📡</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Источники не настроены</h3>
          <p className="text-gray-600">Добавьте RSS-источники новостей для начала работы</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {sources.map((source) => (
            <div 
              key={source.id} 
              className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200/60 hover:shadow-lg transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <h5 className="font-bold text-gray-900 text-lg">{source.name}</h5>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full border border-blue-200">
                      {source.category}
                    </span>
                    {!source.enabled && (
                      <span className="px-3 py-1 bg-red-100 text-red-800 text-sm rounded-full border border-red-200">
                        Отключен
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 break-all mb-2 font-mono bg-gray-50 px-3 py-2 rounded-lg">
                    {source.url}
                  </p>
                  <p className="text-xs text-gray-500">
                    Добавлен: {new Date(source.created_at).toLocaleDateString('ru-RU')}
                  </p>
                </div>
                
                <div className="flex items-center space-x-2 ml-6">
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                    title="Открыть RSS"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}