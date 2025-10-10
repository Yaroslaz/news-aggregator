import { NextRequest, NextResponse } from 'next/server'
// Импортируйте ваш supabase из нужного места
import { supabase } from '@/lib/supabase' 

// Определяем интерфейс для контекста маршрута, содержащего динамические параметры
interface RouteContext {
  params: {
    id: string
  }
}

export async function PATCH(
  request: NextRequest,
  // Используем деструктуризацию, но с явным типом RouteContext
  { params }: RouteContext
) {
  try {
    const { enabled } = await request.json()
    
    // Внимание: Если вы используете 'import("@/lib/supabase")', 
    // убедитесь, что ваш импорт выглядит как:
    // const { supabase } = await import('@/lib/supabase')
    // В данном примере я предполагаю, что supabase импортирован выше.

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
  // Используем деструктуризацию, но с явным типом RouteContext
  { params }: RouteContext
) {
  try {
    // Внимание: Снова предполагается, что supabase импортирован выше.
    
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