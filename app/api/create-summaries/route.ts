// app/api/create-summaries/route.ts
import { NextRequest } from 'next/server'
import { processSummariesBatch } from '@/lib/aiSummarizer'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    // Получаем ВСЕ новости для создания сводок
    const { data: items, error } = await supabase
      .from('news_items')
      .select('content_hash')
      .order('pub_date', { ascending: false })
      .limit(100) // Обрабатываем последние 100 новостей

    if (error) {
      return Response.json(
        { error: 'Ошибка получения новостей', details: error.message },
        { status: 500 }
      )
    }

    if (!items || items.length === 0) {
      return Response.json(
        { error: 'Новости не найдены' },
        { status: 404 }
      )
    }

    const contentHashes = items.map(item => item.content_hash)
    
    // Запускаем создание сводок для ВСЕХ новостей
    await processSummariesBatch(contentHashes)
    
    return Response.json({
      success: true,
      message: `Начато создание AI-сводок для ${items.length} новостей`,
      processed: items.length,
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    return Response.json({
      success: false,
      error: 'Ошибка создания сводок',
      details: String(error)
    }, { status: 500 })
  }
}