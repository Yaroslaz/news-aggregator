import NewsFeed from '@/components/NewsFeed'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Современная шапка с градиентом */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-2xl">📰</span>
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  AI Новостной Агрегатор
                </h1>
                <p className="text-gray-600 text-sm sm:text-base">
                  Умные сводки новостей с YandexGPT
                </p>
              </div>
            </div>
            
            {/* Статистика */}
            <div className="hidden sm:flex items-center space-x-6 text-sm">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">50+</div>
                <div className="text-gray-500">Источников</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">AI</div>
                <div className="text-gray-500">Сводки</div>
              </div>
            </div>
          </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <NewsFeed />
      </main>
      
      {/* Современный футер */}
      <footer className="bg-white border-t border-gray-200 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-2 text-gray-600">
              <span className="text-lg">🤖</span>
              <span>Powered by YandexGPT + Next.js + Supabase</span>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>Online</span>
              </div>
              <span>•</span>
              <span>Обновлено {new Date().toLocaleTimeString('ru-RU')}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}