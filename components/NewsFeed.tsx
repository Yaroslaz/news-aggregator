// components/NewsFeed.tsx

'use client'

import React, { useState, useEffect, useRef } from 'react'
// ... (импорты остаются)
import { NewsCard } from './NewsCard'
import { SourceManager } from './SourceManager'
import type { NewsItem } from '@/types/news'

// ... (интерфейсы остаются)
interface NewsResponse {
  items: NewsItem[]
  count: number
  timestamp: string
}

interface NewsFeedProps {
  onHeaderVisibilityChange?: (visible: boolean) => void
  onStatsChange?: (stats: { total: number, withSummaries: number }) => void
  onSearchChange?: (term: string) => void
  onUpdateFeed?: () => void
  onToggleSources?: () => void
  updating?: boolean
  showSources?: boolean
  searchTerm?: string
  sourcesRef?: React.RefObject<HTMLDivElement | null>
  aiToggleRequest?: number
  onAiStateChange?: (state: { enabled: boolean; shown: boolean; loading: boolean }) => void
  newsFeedSearchRef?: React.RefObject<HTMLInputElement | null>;
}


export default function NewsFeed({ /* ... пропсы ... */ 
  onHeaderVisibilityChange,
  onStatsChange,
  onSearchChange,
  onUpdateFeed,
  onToggleSources,
  updating = false,
  showSources = false,
  searchTerm: parentSearchTerm = '', 
  sourcesRef,
  aiToggleRequest = 0,
  onAiStateChange,
  newsFeedSearchRef
}: NewsFeedProps) {
  
  const [news, setNews] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState({ total: 0, withSummaries: 0 })
  const [currentLimit, setCurrentLimit] = useState(25)
  const [showAiSummaries, setShowAiSummaries] = useState(false)
  const [aiSummariesEnabled, setAiSummariesEnabled] = useState(false)
  const [isAiLoading, setIsAiLoading] = useState(false) 
  
  // ИЗМЕНЕНЫ СТЕЙТЫ для управления прогрессом
  const [isProgressActive, setIsProgressActive] = useState(false) 
  const [progressPercent, setProgressPercent] = useState(0)
  const progressIntervalRef = useRef<number | null>(null);
  
  const [mounted, setMounted] = useState(false)

  const controlsRef = useRef<HTMLDivElement>(null)
  const initialAiToggleRequest = useRef(aiToggleRequest)
  
  // КОНСТАНТЫ ПРОГРЕССА
  const PROGRESS_STOP_POINT = 90; 
  const UPDATE_DURATION = 5000; // 5 секунд до 90% для Обновления
  const AI_DURATION = 15000; // 15 секунд до 90% для AI-сводок


  // =======================================================
  // ЛОГИКА ПРОГРЕССА
  // =======================================================

  const startClientProgress = (isAi: boolean) => {
    setProgressPercent(0);
    setIsProgressActive(true);
    setIsAiLoading(isAi); // Устанавливаем AI-состояние для цвета

    if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
    }

    let currentProgress = 0;
    const duration = isAi ? AI_DURATION : UPDATE_DURATION;
    // Шаг: 100ms * (90% / Длительность в мс)
    const step = PROGRESS_STOP_POINT / (duration / 100); 

    const intervalId = setInterval(() => {
        currentProgress += step;

        if (currentProgress >= PROGRESS_STOP_POINT) {
            currentProgress = PROGRESS_STOP_POINT;
            clearInterval(intervalId);
            progressIntervalRef.current = null;
        }

        setProgressPercent(Math.min(currentProgress, PROGRESS_STOP_POINT));
    }, 100);

    progressIntervalRef.current = intervalId as unknown as number;
  };

  const stopClientProgress = (error = false) => {
    // Останавливаем медленный прогресс, если он активен
    if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
    }

    if (error) {
        // При ошибке - быстро сбрасываем
        setProgressPercent(0);
        setTimeout(() => {
            setIsProgressActive(false);
            setIsAiLoading(false);
        }, 500);
        return;
    }

    // При успехе - доводим до 100% (быстрая анимация)
    setProgressPercent(100);
    setTimeout(() => {
        setIsProgressActive(false);
        setIsAiLoading(false);
        setProgressPercent(0);
    }, 500);
  };
  
  // =======================================================
  // ОСНОВНЫЕ ФУНКЦИИ
  // =======================================================


  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return

    const handleScroll = () => {
      if (controlsRef.current) {
        const rect = controlsRef.current.getBoundingClientRect()
        const isControlsBelowViewport = rect.bottom < -50
        onHeaderVisibilityChange?.(isControlsBelowViewport)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [onHeaderVisibilityChange, mounted])
  
  useEffect(() => {
    onAiStateChange?.({
      enabled: aiSummariesEnabled,
      shown: showAiSummaries,
      loading: isAiLoading,
    })
  }, [aiSummariesEnabled, showAiSummaries, isAiLoading, onAiStateChange])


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
      const newStats = {
        total: data.items?.length || 0,
        withSummaries
      }
      setStats(newStats)
      onStatsChange?.(newStats)
      
      if (withSummaries > 0 && !aiSummariesEnabled) {
        setAiSummariesEnabled(true)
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

  const createSummariesForNewItems = async () => {
    startClientProgress(true); // Старт прогресса AI (Фиолетовый)

    try {
      const response = await fetch('/api/create-summaries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ onlyNew: true })
      })
      
      if (response.ok) {
        // Успешный ответ сервера - теперь ждем, пока обработаются данные и загружаем их
        // Добавлен небольшой таймаут, чтобы дать прогресс-бару постоять на 90%
        await new Promise(resolve => setTimeout(resolve, 500)); 
        
        stopClientProgress(); 
        
        // Загружаем обновленные новости с новыми сводками
        setTimeout(() => fetchNews(parentSearchTerm, true, currentLimit), 500); 
      } else {
         throw new Error(`HTTP ${response.status}`)
      }
    } catch (err) {
      console.error('Ошибка создания сводок для новых элементов:', err)
      setError('Ошибка создания AI-сводок')
      stopClientProgress(true); // Остановка с ошибкой
    }
  }


  const updateFeed = async () => {
    startClientProgress(false); // Старт прогресса Обновления (Синий)

    try {
      const response = await fetch('/api/fetch-news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      
      await fetchNews(parentSearchTerm, false, currentLimit) 
      setLastUpdate(new Date())

      // Обновление завершено
      stopClientProgress(); 
      
      if (aiSummariesEnabled) {
        // Если AI включен, запускаем создание сводок после того, как прогресс обновления исчезнет
        setTimeout(() => createSummariesForNewItems(), 600);
      }
    } catch (err) {
      console.error('Ошибка обновления:', err)
      setError('Ошибка обновления новостей')
      stopClientProgress(true); // Остановка с ошибкой
    } finally {
      onUpdateFeed?.()
    }
  }

  const toggleAiSummaries = async () => {
    if (isAiLoading) return

    if (!aiSummariesEnabled) {
      startClientProgress(true); // Старт прогресса AI (Фиолетовый)
      
      try {
        const response = await fetch('/api/create-summaries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        })
        
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        
        // Добавлен небольшой таймаут
        await new Promise(resolve => setTimeout(resolve, 500)); 

        await fetchNews(parentSearchTerm, false, currentLimit);

        setAiSummariesEnabled(true)
        setShowAiSummaries(true)

        stopClientProgress();
      } catch (err) {
        console.error('Ошибка создания сводок:', err)
        setError('Ошибка создания AI-сводок')
        stopClientProgress(true);
      }
    } else {
      setShowAiSummaries(prev => !prev)
    }
  }

  const loadMoreNews = async () => {
    const newLimit = currentLimit + 25
    setCurrentLimit(newLimit)
    await fetchNews(parentSearchTerm, false, newLimit) 
  }

  useEffect(() => {
    if (!mounted) return
    
    fetchNews(parentSearchTerm, false, currentLimit)
  }, [parentSearchTerm, mounted]) 

  useEffect(() => {
    if (mounted) {
      fetchNews('', false, 25)
    }
  }, [mounted])

  useEffect(() => {
    if (updating && mounted) {
      updateFeed()
    }
  }, [updating, mounted]);
  
  useEffect(() => {
    if (mounted && aiToggleRequest > initialAiToggleRequest.current) {
        toggleAiSummaries();
    }
  }, [aiToggleRequest, mounted]);

  const ProgressBar = () => (
    <div 
      className={`fixed left-0 right-0 z-50 h-1 transition-opacity duration-300
                  md:h-2 
                  top-20 md:top-auto md:bottom-0 
                  ${isProgressActive ? 'opacity-100' : 'opacity-0'}`}
    >
      <div className="h-full bg-gray-200 relative overflow-hidden">
        <div 
          // transition-all duration-200 для быстрого завершения
          className={`h-full transition-all duration-500 relative ${isAiLoading ? 'bg-gradient-to-r from-purple-600 to-purple-400' : 'bg-gradient-to-r from-blue-600 to-blue-400'}`}
          style={{ width: `${progressPercent}%` }}
        >
          {/* Имитация движения (shimmer) */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent" style={{ backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
        </div>
      </div>
      <style jsx>{`@keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }`}</style>
    </div>
  )

  if (!mounted) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-lg text-gray-600">Загрузка...</div>
        </div>
      </div>
    )
  }

  return (
    <>
      <ProgressBar />
      
      <div className="max-w-7xl mx-auto">
        <div 
          ref={controlsRef}
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 mb-8 transition-all duration-300"
        >
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full lg:max-w-md">
              <input
                type="search"
                ref={newsFeedSearchRef}
                placeholder="Поиск новостей..."
                value={parentSearchTerm}
                onChange={(e) => onSearchChange?.(e.target.value)} 
                className="w-full px-4 py-3 pl-12 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-500 transition-all duration-200"
              />
              <svg className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" 
                   fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <button
                onClick={updateFeed}
                // Отключаем, если идет обновление или активен любой прогресс
                disabled={updating || isProgressActive}
                className="flex-1 sm:flex-initial px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-all duration-200 font-medium shadow-lg flex items-center justify-center space-x-2 hover:shadow-xl hover:-translate-y-0.5"
              >
                <svg className={`h-5 w-5 ${updating || isProgressActive ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>{updating ? 'Сбор новостей...' : 'Обновить новости'}</span>
              </button>

              <button
                onClick={toggleAiSummaries}
                // Отключаем, если идет загрузка AI
                disabled={isAiLoading || (isProgressActive && isAiLoading)}
                className={`flex-1 sm:flex-initial px-6 py-3 ${
                  isAiLoading ? 'bg-purple-400' :
                  aiSummariesEnabled 
                    ? (showAiSummaries ? 'bg-purple-600 hover:bg-purple-700' : 'bg-gray-600 hover:bg-gray-700')
                    : 'bg-green-600 hover:bg-green-700'
                } text-white rounded-xl disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-200 font-medium shadow-lg flex items-center justify-center space-x-2 hover:shadow-xl hover:-translate-y-0.5`}
              >
                {isAiLoading ? (
                  <>
                    <svg className="h-5 w-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                            d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span>Создание AI-сводок...</span>
                  </>
                ) : (
                  <>
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                            d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span>
                      {!aiSummariesEnabled 
                        ? 'AI-сводки' 
                        : showAiSummaries 
                          ? 'Скрыть AI-сводки'
                          : 'Показать AI-сводки'
                      }
                    </span>
                  </>
                )}
              </button>

              <button
                onClick={onToggleSources}
                className={`flex-1 sm:flex-initial px-6 py-3 ${showSources ? 'bg-gray-700' : 'bg-gray-600'} text-white rounded-xl hover:bg-gray-700 transition-all duration-200 font-medium shadow-lg flex items-center justify-center space-x-2 hover:shadow-xl hover:-translate-y-0.5`}
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>Настройки</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 text-center border border-gray-200/50 transition-all duration-200 hover:bg-white/70">
            <div className="text-2xl font-bold text-gray-800">{stats.total}</div>
            <div className="text-sm text-gray-600">Показано новостей</div>
          </div>
          
          <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 text-center border border-gray-200/50 transition-all duration-200 hover:bg-white/70">
            <div className="text-2xl font-bold text-green-600 flex items-center justify-center">
              {stats.withSummaries}
              {/* Используем isAiLoading для индикации "в процессе" */}
              {isAiLoading && <span className="ml-2 text-purple-500 animate-pulse">⚡</span>}
            </div>
            <div className="text-sm text-gray-600">
              {isAiLoading ? 'Создаются...' : 'С AI-сводками'}
            </div>
          </div>
          
          <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 text-center border border-gray-200/50 transition-all duration-200 hover:bg-white/70">
            <div className="text-2xl font-bold text-blue-600">
              {stats.total > 0 ? Math.round((stats.withSummaries / stats.total) * 100) : 0}%
            </div>
            <div className="text-sm text-gray-600">Обработано</div>
          </div>
          
          {lastUpdate && (
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 text-center border border-gray-200/50 transition-all duration-200 hover:bg-white/70">
              <div className="text-2xl font-bold text-purple-600">
                {lastUpdate.toLocaleTimeString('ru-RU')}
              </div>
              <div className="text-sm text-gray-600">Обновлено</div>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 flex items-center">
            <svg className="h-5 w-5 mr-3 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        {showSources && (
          <div ref={sourcesRef} className="mb-8 animate-fadeIn">
            <SourceManager onSourceAdded={() => fetchNews(parentSearchTerm, false, currentLimit)} />
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <div className="text-lg text-gray-600">Загружаем новости...</div>
          </div>
        ) : news.length === 0 ? (
          <div className="text-center py-12">
            <svg className="h-16 w-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9.5a2.5 2.5 0 00-2.5-2.5H15" />
            </svg>
            <div className="text-xl text-gray-600 mb-4">Новостей не найдено</div>
            <button
              onClick={updateFeed}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              Обновить новости
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {news.map((item, index) => (
              <div key={item.id} className="animate-fadeInUp h-full" style={{ animationDelay: `${index * 50}ms` }}>
                <NewsCard
                  title={item.title}
                  summary={showAiSummaries && item.summary ? item.summary : item.description}
                  link={item.link}
                  pubDate={item.pub_date}
                  sourceName={item.news_sources?.name || 'Неизвестный источник'}
                  category={item.news_sources?.category || ''}
                  hasSummary={!!item.summary && showAiSummaries}
                  imageUrl={item.image_url || null}
                />
              </div>
            ))}
            
            {news.length >= currentLimit && (
              <div className="col-span-full text-center pt-8">
                <button
                  onClick={loadMoreNews}
                  className="px-8 py-3 bg-gray-600 text-white rounded-xl hover:bg-gray-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                >
                  Загрузить ещё 25 новостей
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
        .animate-fadeInUp { animation: fadeInUp 0.4s ease-out; animation-fill-mode: both; }
      `}</style>
    </>
  )
}