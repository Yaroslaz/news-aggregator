// app/api/news/route.ts
import { NextRequest } from 'next/server'
import { getNews } from '@/lib/database'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    const keyword = searchParams.get('q') || undefined
    const sourceIdParam = searchParams.get('source')
    const limitParam = searchParams.get('limit')

    const sourceId = sourceIdParam ? parseInt(sourceIdParam) : undefined
    const limit = limitParam ? Math.min(parseInt(limitParam), 100) : 25 // Для первой страницы 25

    if (sourceIdParam && isNaN(sourceId!)) {
      return new Response(JSON.stringify({ error: 'Неверный параметр source' }), { status: 400 })
    }

    // Ограничиваем вывод
    const filters: { keyword?: string; sourceId?: number; limit?: number } = { keyword, limit }
    if (sourceId) filters.sourceId = sourceId

    const news = await getNews(filters)

    return new Response(
      JSON.stringify({
        items: news,
        count: news.length,
        timestamp: new Date().toISOString()
      }),
      { status: 200 }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ error: 'Ошибка получения новостей' }),
      { status: 500 }
    )
  }
}
