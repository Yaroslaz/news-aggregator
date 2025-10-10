import { NextRequest, NextResponse } from 'next/server'
// Включаем статический импорт, чтобы избежать повторного await import
// Если 'supabase' экспортирован как названный экспорт, используйте:
import { supabase } from '@/lib/supabase' 

// Определяем интерфейс для контекста маршрута
interface RouteContext {
  params: {
    id: string
  }
}

export async function PATCH(
  request: NextRequest,
  // 💡 ИСПРАВЛЕНИЕ: Используем 'context: RouteContext' вместо деструктуризации
  context: RouteContext 
) {
  try {
    const { enabled } = await request.json()
    // Извлекаем params из context
    const { params } = context
    
    // Если вы предпочитаете использовать динамический импорт, замените 
    // const { supabase } = await import('@/lib/supabase')
    
    const { error } = await supabase
      .from('news_sources')
      .update({ enabled })
      .eq('id', params.id)
    
    if (error) throw error
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating source:', error)
    return NextResponse.json({ error: 'Failed to update source' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  // 💡 ИСПРАВЛЕНИЕ: Используем 'context: RouteContext' вместо деструктуризации
  context: RouteContext 
) {
  try {
    // Извлекаем params из context
    const { params } = context
    
    // Если вы предпочитаете использовать динамический импорт, замените 
    // const { supabase } = await import('@/lib/supabase')
    
    const { error } = await supabase
      .from('news_sources')
      .delete()
      .eq('id', params.id)
    
    if (error) throw error
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting source:', error)
    return NextResponse.json({ error: 'Failed to delete source' }, { status: 500 })
  }
}