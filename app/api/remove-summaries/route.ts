// app/api/remove-summaries/route.ts
import { NextRequest } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    console.log('🗑️ Запуск удаления AI-сводок...')
    
    // Удаляем все summary из БД
    const { error } = await supabase
      .from('news_items')
      .update({ summary: null })
      .not('summary', 'is', null)
    
    if (error) {
      console.error('❌ Ошибка удаления сводок:', error)
      throw error
    }
    
    console.log('✅ Все AI-сводки удалены из БД')
    
    return Response.json({
      success: true,
      message: 'AI-сводки успешно удалены',
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    console.error('❌ Ошибка удаления AI-сводок:', error)
    return Response.json({
      success: false,
      error: 'Ошибка удаления AI-сводок',
      details: String(error)
    }, { status: 500 })
  }
}

export async function GET() {
  return POST(new NextRequest('http://localhost:3000/api/remove-summaries', {
    method: 'POST'
  }))
}