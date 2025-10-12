'use client'

import { useState, useEffect, useRef } from 'react'
import NewsFeed from '@/components/NewsFeed'
import { ThemeToggle } from './ThemeToggle'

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

  // Скроллинг к настройкам при их открытии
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
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 backdrop-blur-md shadow-lg z-40 flex justify-around items-center" style={{ 
      background: 'var(--bg-header)',
      borderTop: '1px solid var(--border-light)'
    }}>
      {/* Поиск (только скролл к основному полю) */}
      <button onClick={handleMobileSearchClick} className="flex flex-col items-center justify-center" style={{ color: 'var(--text-default)' }}>
        <svg className="h-6 w-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        <span className="text-xs font-medium">Поиск</span>
      </button>
      {/* Обновить */}
      <button onClick={handleUpdate} disabled={updating} className="flex flex-col items-center justify-center disabled:opacity-50" style={{ color: 'var(--text-default)' }}>
        <svg className={`h-6 w-6 mb-1 ${updating ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
        <span className="text-xs font-medium">Обновить</span>
      </button>
      {/* AI-сводки - ИЗМЕНЕНЫ СТИЛИ */}
      <button 
        onClick={handleAiToggle} 
        disabled={isAiLoading} 
        className={`flex flex-col items-center justify-center disabled:opacity-50 transition-colors ${
          isAiLoading ? 'animate-pulse' : ''
        }`}
        style={{ 
          color: isAiLoading ? '#8b5cf6' :
                 aiSummariesEnabled && showAiSummaries ? '#7c3aed' : 
                 'var(--text-default)'
        }}
      >
        <svg className={`h-6 w-6 mb-1 ${isAiLoading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
        <span className="text-xs font-medium">{!aiSummariesEnabled ? 'AI-сводки' : 'AI'}</span>
      </button>
      {/* Настройки */}
      <button onClick={handleToggleSources} className="flex flex-col items-center justify-center transition-colors" style={{ color: showSources ? '#2563eb' : 'var(--text-default)' }}>
        <svg className="h-6 w-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span className="text-xs font-medium">Настройки</span>
      </button>
    </div>
  );

  return (
    <div className="min-h-screen pb-16 md:pb-0">
      {/* Современная шапка с градиентом */}
      <header className="shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            {/* Логотип и название */}
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg" style={{ backgroundColor: '#00A86B' }}>
                <img src="/logo.svg" alt="Логотип" className="w-8 h-8 filter brightness-0 invert" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-header)' }}>
                  NEXLINE
                </h1>
                <p className="text-sm sm:text-base" style={{ color: 'var(--text-subheader)' }}>
                  Персонализированный список новостей
                </p>
              </div>
            </div>

            {/* Кнопка переключения темы */}
            <div className="md:hidden">
              <ThemeToggle />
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
                  className="w-10 h-10 pl-10 pr-4 rounded-full border focus:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-sm"
                  style={{
                    borderColor: 'var(--border-color)',
                    backgroundColor: 'var(--bg-block)',
                    color: 'var(--text-default)'
                  }}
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
                <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 pointer-events-none"
                  fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: 'var(--text-subheader)' }}>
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
                title="Настройки">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>

              {/* Кнопка переключения темы на десктопе */}
              <ThemeToggle />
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
      <footer className="border-t mt-20 hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-2" style={{ color: 'var(--text-subheader)' }}>
              <span className="text-lg">🤖</span>
              <span>Powered by YandexGPT + Next.js + Supabase</span>
            </div>
            <div className="flex items-center space-x-4 text-sm" style={{ color: 'var(--text-subheader)' }}>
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