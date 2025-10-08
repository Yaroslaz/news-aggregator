// lib/database.ts
import { supabase } from './supabase'
import type { ParsedNewsItem } from '@/types/news'

// КРИТИЧНО: Функция МАКСИМАЛЬНОГО удаления троеточий
function removeAllDots(text: string): string {
  if (!text) return text
  
  let cleaned = text
    // Удаляем ВСЕ виды троеточий
    .replace(/\.{2,}/g, '.') // Множественные точки
    .replace(/…/g, '.') // Символ многоточия
    .replace(/\.\s*\.\s*\./g, '.') // Разделенные троеточия
    .replace(/\s*\.\s*\.\s*/g, '. ') // Троеточия с пробелами
    .replace(/\.\.+/g, '.') // Любые двойные точки и более
    
  // КРИТИЧНО: Убираем троеточие в конце ЦИКЛОМ
  while (cleaned.endsWith('...') || cleaned.endsWith('..') || cleaned.endsWith('. .') || cleaned.endsWith('. ..')) {
    if (cleaned.endsWith('...')) {
      cleaned = cleaned.slice(0, -3).trim()
    } else if (cleaned.endsWith('..')) {
      cleaned = cleaned.slice(0, -2).trim()
    } else if (cleaned.endsWith('. .')) {
      cleaned = cleaned.slice(0, -3).trim()
    } else if (cleaned.endsWith('. ..')) {
      cleaned = cleaned.slice(0, -4).trim()
    }
  }
  
  // Добавляем одну точку в конце если её нет
  if (!cleaned.endsWith('.') && !cleaned.endsWith('!') && !cleaned.endsWith('?')) {
    cleaned += '.'
  }
  
  return cleaned
}

export async function saveNewsItems(items: ParsedNewsItem[]): Promise<number> {
  if (items.length === 0) return 0

  try {
    let savedCount = 0

    for (const item of items) {
      try {
        const { data: existing } = await supabase
          .from('news_items')
          .select('id')
          .eq('link', item.link)
          .maybeSingle()

        if (existing) {
          continue
        }

        // КРИТИЧНО: ПОЛНАЯ очистка от троеточий
        let cleanDescription = removeAllDots(item.description || '')
        let cleanTitle = removeAllDots(item.title || '')
        
        // Если описание получилось слишком коротким
        if (!cleanDescription || cleanDescription.length < 20) {
          cleanDescription = cleanTitle
          if (!cleanDescription.endsWith('.')) {
            cleanDescription += '.'
          }
        }

        // КРИТИЧНО: НЕ ОБРЕЗАЕМ описание - сохраняем ПОЛНОСТЬЮ
        const dbItem = {
          source_id: item.sourceId,
          title: cleanTitle,
          link: item.link,
          description: cleanDescription, // ПОЛНОЕ описание
          pub_date: item.pubDate.toISOString(),
          content_hash: item.contentHash,
          image_url: item.imageUrl || null
        }

        const { error } = await supabase
          .from('news_items')
          .insert(dbItem)

        if (!error) {
          savedCount++
        }

      } catch (itemError) {
        // Игнорируем ошибки отдельных элементов
      }
    }

    return savedCount

  } catch (error) {
    return 0
  }
}

export async function getNews(filters: {
  keyword?: string
  sourceId?: number
  limit?: number
} = {}) {
  try {
    let query = supabase
      .from('news_items')
      .select(`
        *,
        news_sources (
          name,
          category
        )
      `)
      .order('pub_date', { ascending: false })

    if (filters.keyword) {
      query = query.or(`title.ilike.%${filters.keyword}%,description.ilike.%${filters.keyword}%`)
    }

    if (filters.sourceId) {
      query = query.eq('source_id', filters.sourceId)
    }

    query = query.limit(filters.limit || 50)

    const { data, error } = await query

    if (error) {
      return []
    }

    // КРИТИЧНО: Убираем троеточия при получении из БД И НЕ ОБРЕЗАЕМ
    const cleanedData = (data || []).map(item => ({
      ...item,
      title: removeAllDots(item.title || ''),
      description: removeAllDots(item.description || ''), // ПОЛНОЕ описание
      summary: item.summary ? removeAllDots(item.summary) : item.summary // ПОЛНАЯ сводка
    }))

    return cleanedData

  } catch (error) {
    return []
  }
}