'use client'

import React, { useState, useEffect } from 'react'
import { NewsCard } from './NewsCard'
import { SourceManager } from './SourceManager'
import type { NewsItem } from '@/types/news'

interface NewsResponse {
  items: NewsItem[]
  count: number
  timestamp: string
}

export default function NewsFeed() {
  const [news, setNews] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [creatingSummaries, setCreatingSummaries] = useState(false)
  const [removingSummaries, setRemovingSummaries] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [showSources, setShowSources] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState({ total: 0, withSummaries: 0 })
  const [currentLimit, setCurrentLimit] = useState(25)
  const [showAiSummaries, setShowAiSummaries] = useState(false)

  const fetchNews = async (keyword?: string, silent = false, limit = currentLimit) => {
    try {
      if (!silent) setLoading(true)
      
      const params = new URLSearchParams()
      if (keyword) params.set('q', keyword)
      params.set('limit', limit.toString())
      
      const response = await fetch(`/api/news?${params}`)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      
      const data: NewsResponse = await response.json()
      setNews(data.items || [])
      
      const withSummaries = (data.items || []).filter(item => item.summary).length
      setStats({
        total: data.items?.length || 0,
        withSummaries
      })
      
      if (withSummaries > 0) {
        setShowAiSummaries(true)
      }
      
      setError(null)
    } catch (err) {
      console.error('Ошибка загрузки новостей:', err)
      setError('Ошибка загрузки новостей')
    } finally {
      setLoading(false)
    }
  }

  const updateFeed = async () => {
    setUpdating(true)
    try {
      const response = await fetch('/api/fetch-news', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      
      // КРИТИЧНО: Обновляем сразу после сбора новостей
      await fetchNews(searchTerm, false, currentLimit)
      setLastUpdate(new Date())
      
    } catch (err) {
      console.error('Ошибка обновления:', err)
      setError('Ошибка обновления новостей')
    } finally {
      setUpdating(false)
    }
  }

  const createSummaries = async () => {
    setCreatingSummaries(true)
    try {
      const response = await fetch('/api/create-summaries', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      
      // Обновляем новости каждые 3 секунды во время создания
      const updateInterval = setInterval(async () => {
        await fetchNews(searchTerm, true, currentLimit)
      }, 3000)
      
      // Останавливаем обновления через 2 минуты
      setTimeout(() => {
        clearInterval(updateInterval)
        setCreatingSummaries(false)
      }, 120000)
      
      setShowAiSummaries(true)
      
    } catch (err) {
      console.error('Ошибка создания сводок:', err)
      setError('Ошибка создания AI-сводок')
      setCreatingSummaries(false)
    }
  }

  const removeSummaries = async () => {
    setRemovingSummaries(true)
    try {
      const response = await fetch('/api/remove-summaries', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      
      setShowAiSummaries(false)
      await fetchNews(searchTerm, false, currentLimit)
      
    } catch (err) {
      console.error('Ошибка удаления сводок:', err)
      setError('Ошибка удаления AI-сводок')
    } finally {
      setRemovingSummaries(false)
    }
  }

  const loadMoreNews = async () => {
    const newLimit = currentLimit + 25
    setCurrentLimit(newLimit)
    await fetchNews(searchTerm, false, newLimit)
  }

  // Поиск с задержкой
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchNews(searchTerm, false, currentLimit)
    }, 500)
    return () => clearTimeout(timeoutId)
  }, [searchTerm])

  // Первоначальная загрузка
  useEffect(() => {
    fetchNews('', false, 25)
  }, [])

  return (
    <div className="space-y-8">
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
        <div className="space-y-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Поиск новостей..."
              className="w-full pl-12 pr-4 py-4 bg-gray-50/80 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-gray-900 placeholder-gray-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={updateFeed}
              disabled={updating}
              className="flex-1 sm:flex-initial px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium shadow-lg hover:shadow-blue-500/25 flex items-center justify-center space-x-2"
            >
              <svg className={`w-5 h-5 ${updating ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>{updating ? 'Сбор новостей...' : 'Обновить новости'}</span>
            </button>

            {stats.withSummaries > 0 ? (
              <button
                onClick={removeSummaries}
                disabled={removingSummaries}
                className="flex-1 sm:flex-initial px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl hover:from-red-700 hover:to-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium shadow-lg hover:shadow-red-500/25 flex items-center justify-center space-x-2"
              >
                <svg className={`w-5 h-5 ${removingSummaries ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                <span>{removingSummaries ? 'Удаление AI-сводок...' : 'Убрать AI-сводки'}</span>
              </button>
            ) : (
              <button
                onClick={createSummaries}
                disabled={creatingSummaries}
                className="flex-1 sm:flex-initial px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium shadow-lg hover:shadow-purple-500/25 flex items-center justify-center space-x-2"
              >
                <svg className={`w-5 h-5 ${creatingSummaries ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <span>{creatingSummaries ? 'Создание AI-сводок...' : 'Создать AI-сводки для всех'}</span>
              </button>
            )}
            
            <button
              onClick={() => setShowSources(!showSources)}
              className="flex-1 sm:flex-initial px-6 py-3 bg-gray-600 text-white rounded-xl hover:bg-gray-700 transition-all font-medium shadow-lg flex items-center justify-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Источники</span>
            </button>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-sm text-gray-500">Показано новостей</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {stats.withSummaries}
                {creatingSummaries && <span className="ml-1 animate-pulse">⚡</span>}
              </div>
              <div className="text-sm text-gray-500">
                {creatingSummaries ? 'Создаются...' : 'С AI-сводками'}
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {stats.total > 0 ? Math.round((stats.withSummaries / stats.total) * 100) : 0}%
              </div>
              <div className="text-sm text-gray-500">Обработано</div>
            </div>
            {lastUpdate && (
              <div className="text-center">
                <div className="text-sm font-medium text-gray-700">
                  {lastUpdate.toLocaleTimeString('ru-RU')}
                </div>
                <div className="text-sm text-gray-500">Обновлено</div>
              </div>
            )}
          </div>
        </div>
        
        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <div className="flex items-center space-x-3">
              <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-red-700 font-medium">{error}</span>
            </div>
          </div>
        )}
      </div>

      {showSources && (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
          <SourceManager onSourceAdded={() => fetchNews(searchTerm, false, currentLimit)} />
        </div>
      )}

      {loading ? (
        <div className="text-center py-16">
          <div className="inline-flex items-center space-x-3">
            <svg className="animate-spin w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span className="text-xl text-gray-600">Загружаем новости...</span>
          </div>
        </div>
      ) : news.length === 0 ? (
        <div className="text-center py-16 bg-white/50 rounded-2xl border border-gray-200/50">
          <div className="text-6xl mb-4">📰</div>
          <h3 className="text-2xl font-bold text-gray-800 mb-4">Новостей не найдено</h3>
          <button
            onClick={updateFeed}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all"
          >
            Обновить новости
          </button>
        </div>
      ) : (
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {news.map((item) => (
              <NewsCard
                key={item.id}
                title={item.title}
                summary={showAiSummaries && item.summary ? item.summary : item.description}
                link={item.link}
                pubDate={item.pub_date}
                sourceName={item.news_sources?.name || 'Неизвестный источник'}
                category={item.news_sources?.category || 'Общие'}
                hasSummary={showAiSummaries && !!item.summary}
                imageUrl={item.image_url}
              />
            ))}
          </div>
          
          {news.length >= currentLimit && (
            <div className="text-center mt-8">
              <button
                onClick={loadMoreNews}
                className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all font-medium shadow-lg hover:shadow-blue-500/25 flex items-center justify-center space-x-2 mx-auto"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>Загрузить ещё 25 новостей</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}