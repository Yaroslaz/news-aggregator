import { NextRequest } from 'next/server'
import { supabase } from '@/lib/supabase'

// Получение списка источников
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('news_sources')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) {
      throw error
    }
    
    return Response.json({ sources: data || [] })
    
  } catch (error) {
    console.error('❌ Ошибка получения источников:', error)
    return Response.json(
      { error: 'Ошибка получения источников' }, 
      { status: 500 }
    )
  }
}

// Добавление нового источника
export async function POST(request: NextRequest) {
  try {
    const { name, url, category } = await request.json()
    
    // Валидация
    if (!name || !url) {
      return Response.json(
        { error: 'Обязательные поля: name, url' }, 
        { status: 400 }
      )
    }
    
    // Проверяем, что это валидный URL
    try {
      new URL(url)
    } catch {
      return Response.json(
        { error: 'Неверный формат URL' }, 
        { status: 400 }
      )
    }
    
    // Добавляем в БД
    const { data, error } = await supabase
      .from('news_sources')
      .insert({
        name: name.trim(),
        url: url.trim(),
        category: category?.trim() || 'Пользовательские'
      })
      .select()
    
    if (error) {
      if (error.code === '23505') { // Нарушение уникальности
        return Response.json(
          { error: 'Источник с таким URL уже существует' }, 
          { status: 409 }
        )
      }
      throw error
    }
    
    return Response.json({ 
      message: 'Источник добавлен', 
      source: data 
    })
    
  } catch (error) {
    console.error('❌ Ошибка добавления источника:', error)
    return Response.json(
      { error: 'Ошибка добавления источника' }, 
      { status: 500 }
    )
  }
}
