import { NextRequest, NextResponse } from 'next/server'
// Включаем статический импорт
import { supabase } from '@/lib/supabase' 

export async function PATCH(
  request: NextRequest,
  // 💡 ИСПРАВЛЕНИЕ: Используем 'any' для обхода ошибки компилятора Next.js
  { params }: any 
) {
  try {
    const { enabled } = await request.json()
    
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
  // 💡 ИСПРАВЛЕНИЕ: Используем 'any' для обхода ошибки компилятора Next.js
  { params }: any 
) {
  try {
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