// app/api/fetch-news/route.ts
import { NextRequest } from 'next/server'
import { parseRSSFeed, getAllActiveSources } from '@/lib/rssParser'
import { saveNewsItems } from '@/lib/database'

export async function POST(request: NextRequest) {
  try {
    const sources = await getAllActiveSources()
    
    if (sources.length === 0) {
      return Response.json(
        { error: 'Нет активных источников' },
        { status: 400 }
      )
    }

    let totalNewItems = 0
    const results = []

    // БЫСТРО: Обрабатываем источники параллельно
    const promises = sources.map(async (source) => {
      try {
        const items = await parseRSSFeed(source.url, source.id)
        
        if (items.length > 0) {
          const savedCount = await saveNewsItems(items)
          totalNewItems += savedCount
          return {
            source: source.name,
            found: items.length,
            new: savedCount
          }
        } else {
          return {
            source: source.name,
            found: 0,
            new: 0
          }
        }
        
      } catch (sourceError) {
        return {
          source: source.name,
          error: String(sourceError),
          found: 0,
          new: 0
        }
      }
    })

    // Ждем все источники максимум 10 секунд
    const timeoutPromise = new Promise((resolve) => {
      setTimeout(() => resolve([]), 10000)
    })

    const allResults = await Promise.race([
      Promise.all(promises),
      timeoutPromise
    ])

    results.push(...(allResults as any[]))
    
    return Response.json({
      success: true,
      totalNewItems,
      results,
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    return Response.json({
      success: false,
      error: 'Ошибка сбора новостей',
      details: String(error)
    }, { status: 500 })
  }
}