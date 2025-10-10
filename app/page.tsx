'use client'

import { useState, useEffect, useRef } from 'react'
import NewsFeed from '@/components/NewsFeed'

export default function HomePage() {
  const [isMenuVisible, setIsMenuVisible] = useState(false)
  const [stats, setStats] = useState({ total: 0, withSummaries: 0 })
  const [searchTerm, setSearchTerm] = useState('')
  const [updating, setUpdating] = useState(false)
  const [showSources, setShowSources] = useState(false)
  const [currentTime, setCurrentTime] = useState('')
  const [mounted, setMounted] = useState(false)

  // Для предотвращения закрытия компактного поиска
  const [isHeaderSearchFocused, setIsHeaderSearchFocused] = useState(false)

  // Состояния для управления AI-сводками
  const [aiToggleRequest, setAiToggleRequest] = useState(0)
  const [aiSummariesEnabled, setAiSummariesEnabled] = useState(false)
  const [showAiSummaries, setShowAiSummaries] = useState(false)
  const [isAiLoading, setIsAiLoading] = useState(false)


  const sourcesRef = useRef<HTMLDivElement | null>(null)
  // Реф для поля поиска в NewsFeed (для мобильного тулбара)
  const newsFeedSearchRef = useRef<HTMLInputElement>(null);


  // Избегаем hydration mismatch
  useEffect(() => {
    setMounted(true)
    setCurrentTime(new Date().toLocaleTimeString('ru-RU'))

    // Обновляем время каждые 30 секунд
    const interval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('ru-RU'))
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  // Скроллинг к источникам при их открытии
  useEffect(() => {
    if (showSources && sourcesRef.current && mounted) {
      setTimeout(() => {
        sourcesRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        })
      }, 100)
    }
  }, [showSources, mounted])

  const handleToggleSources = () => {
    setShowSources(prev => !prev)
  }

  const handleUpdate = () => setUpdating(true)

  const handleAiToggle = () => {
    setAiToggleRequest(c => c + 1)
  }

  const handleAiStateChange = (state: { enabled: boolean; shown: boolean; loading: boolean }) => {
    setAiSummariesEnabled(state.enabled)
    setShowAiSummaries(state.shown)
    setIsAiLoading(state.loading)
  }

  // Функция для мобильного поиска: скролл и фокус
  const handleMobileSearchClick = () => {
    if (newsFeedSearchRef.current) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        // Прокрутка к полю поиска в NewsFeed
        newsFeedSearchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        newsFeedSearchRef.current?.focus();
      }, 150);
    }
  };

  // TabBar (Мобильный тулбар) - Отображается ТОЛЬКО на мобильных
  const TabBar = () => (
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-t border-gray-200 shadow-lg z-40 flex justify-around items-center">
      {/* Поиск (только скролл к основному полю) */}
      <button onClick={handleMobileSearchClick} className="flex flex-col items-center justify-center text-gray-700">
        <svg className="h-6 w-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        <span className="text-xs font-medium">Поиск</span>
      </button>
      {/* Обновить */}
      <button onClick={handleUpdate} disabled={updating} className="flex flex-col items-center justify-center text-gray-700 disabled:text-gray-400">
        <svg className={`h-6 w-6 mb-1 ${updating ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
        <span className="text-xs font-medium">Обновить</span>
      </button>
      {/* AI-сводки - ИЗМЕНЕНЫ СТИЛИ */}
      <button 
        onClick={handleAiToggle} 
        disabled={isAiLoading} 
        className={`flex flex-col items-center justify-center disabled:text-gray-400 transition-colors ${
          isAiLoading ? 'text-purple-500 animate-pulse' :
          aiSummariesEnabled && showAiSummaries ? 'text-purple-600' : 
          'text-gray-700'
        }`}
      >
        <svg className={`h-6 w-6 mb-1 ${isAiLoading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
        <span className="text-xs font-medium">{!aiSummariesEnabled ? 'AI-сводки' : 'AI'}</span>
      </button>
      {/* Источники */}
      <button onClick={handleToggleSources} className={`flex flex-col items-center justify-center transition-colors ${showSources ? 'text-blue-600' : 'text-gray-700'}`}>
        <svg className="h-6 w-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
        <span className="text-xs font-medium">Источники</span>
      </button>
    </div>
  );


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pb-16 md:pb-0" style={{ backgroundColor: '#f8fafc', backgroundImage: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)' }}>
      {/* Современная шапка с градиентом */}
      <header className="bg-white/90 backdrop-blur-md shadow-sm border-b sticky top-0 z-50" style={{ borderBottomColor: '#66717E20' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            {/* Логотип и название */}
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg" style={{ backgroundColor: '#00A86B' }}>
                <img src="/logo.svg" alt="Логотип" className="w-8 h-8 filter brightness-0 invert" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: '#081022' }}>
                  NEXLINE
                </h1>
                <p className="text-sm sm:text-base" style={{ color: '#66717E' }}>
                  Персонализированный список новостей
                </p>
              </div>
            </div>

            {/* ДЕСКТОПНЫЙ ТУЛБАР: Скрыт на мобильных (hidden md:flex) */}
            <div className={`hidden md:flex items-center space-x-3 transition-all duration-300 ${
              isMenuVisible || isHeaderSearchFocused ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
            }`}>
              {/* ОРИГИНАЛЬНЫЙ Компактный поиск */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Поиск..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-10 h-10 pl-10 pr-4 rounded-full border border-gray-300 focus:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-500 transition-all duration-300 text-sm"
                  onFocus={(e) => {
                    e.target.placeholder = 'Поиск новостей...'
                    setIsHeaderSearchFocused(true)
                  }}
                  onBlur={(e) => {
                    if (!searchTerm) {
                      e.target.placeholder = 'Поиск...'
                    }
                    setIsHeaderSearchFocused(false)
                  }}
                />
                <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none"
                  fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* Кнопки тулбара */}
              <button
                onClick={handleUpdate}
                disabled={updating}
                className="w-10 h-10 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5"
                title="Обновить новости"
              >
                <svg className={`h-4 w-4 ${updating ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>

              {/* AI-сводки - ИЗМЕНЕНЫ СТИЛИ */}
              <button
                onClick={handleAiToggle}
                disabled={isAiLoading}
                className={`w-10 h-10 ${
                  isAiLoading ? 'bg-purple-400' : // Во время загрузки
                  aiSummariesEnabled 
                    ? (showAiSummaries ? 'bg-purple-600' : 'bg-gray-600') // Включен: Фиолетовый (показан) / Серый (скрыт)
                    : 'bg-green-600' // Выключен: Зеленый (для активации)
                } hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5`}
                title={!aiSummariesEnabled ? 'Создать AI-сводки' : showAiSummaries ? 'Скрыть AI-сводки' : 'Показать AI-сводки'}
              >
                <svg className={`h-4 w-4 ${isAiLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </button>

              <button
                onClick={handleToggleSources}
                className={`w-10 h-10 ${showSources ? 'bg-gray-700' : 'bg-gray-600'} hover:bg-gray-700 rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5`}
                title="Источники"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <NewsFeed
          onHeaderVisibilityChange={setIsMenuVisible}
          onStatsChange={setStats}
          onSearchChange={setSearchTerm}
          updating={updating}
          showSources={showSources}
          searchTerm={searchTerm}
          sourcesRef={sourcesRef}
          onUpdateFeed={() => {
            setUpdating(false)
          }}
          onToggleSources={handleToggleSources}
          aiToggleRequest={aiToggleRequest}
          onAiStateChange={handleAiStateChange}
          newsFeedSearchRef={newsFeedSearchRef}
        />
      </main>

      {/* Мобильный тулбар (TabBar) - Отображается ТОЛЬКО на мобильных */}
      <TabBar />

      {/* Современный футер (Скрыт на мобильных, чтобы не перекрывать TabBar) */}
      <footer className="bg-white border-t mt-20 hidden md:block" style={{ borderTopColor: '#66717E30' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-2" style={{ color: '#66717E' }}>
              <span className="text-lg">🤖</span>
              <span>Powered by YandexGPT + Next.js + Supabase</span>
            </div>
            <div className="flex items-center space-x-4 text-sm" style={{ color: '#66717E' }}>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: '#00A86B' }}></div>
                <span>Online</span>
              </div>
              <span>•</span>
              <span>
                {mounted ? `Обновлено ${currentTime}` : 'Обновлено...'}
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}