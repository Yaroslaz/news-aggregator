// lib/rssParser.ts

import { XMLParser } from 'fast-xml-parser'
import { createHash } from 'crypto'
import { supabase } from './supabase'
import type { ParsedNewsItem, NewsSource } from '@/types/news'

// -------------------------------------------
// Функция удаления всех троеточий
function removeAllDots(text: string): string {
  if (!text) return text
  let cleaned = text
    .replace(/\.{2,}/g, '.')
    .replace(/…/g, '.')
    .replace(/\.\s*\.\s*\./g, '.')
    .replace(/\s*\.\s*\.\s*/g, '. ')
    .replace(/\.{2,}/g, '.')
  while (cleaned.endsWith('...') || cleaned.endsWith('..') || cleaned.endsWith('. .')) {
    if (cleaned.endsWith('...')) cleaned = cleaned.slice(0, -3).trim()
    else if (cleaned.endsWith('..')) cleaned = cleaned.slice(0, -2).trim()
    else if (cleaned.endsWith('. .')) cleaned = cleaned.slice(0, -3).trim()
  }
  if (!cleaned.endsWith('.') && !cleaned.endsWith('!') && !cleaned.endsWith('?')) {
    cleaned += '.'
  }
  return cleaned
}

// -------------------------------------------
// Очищает текст от мусора (редакция, источник и т.д.)
function cleanHtml(text: string): string {
  if (!text) return ''
  let cleaned = text
    .replace(/<[^>]*>/g, '')
    .replace(/&[a-zA-Z0-9#]+;/g, ' ')
    .replace(/Главная[А-Яа-я\s]*/gi, '')
    .replace(/Редакция сайта [А-Яа-я\s]*\d{1,2}:\d{2}/gi, '')
    .replace(/\d{1,2}:\d{2}[А-Яа-я\s]*/gi, '')
    .replace(/Канал RT на Telegram\.me RT на русском Вконтакте Twitter RT Russian Канал RT на Max\.ru RT на русском в rutube RT на русск[а-я]*/gi, '')
    .replace(/RT на русском[А-Яа-я\s\.\-_]*/gi, '')
    .replace(/Канал [A-Za-z\s]+на [A-Za-z\s\.]+/gi, '')
    .replace(/(Telegram\.me|Telegram|Вконтакте|Twitter|rutube|YouTube|Max\.ru)[\w\s\.\-_]*/gi, '')
    .replace(/Подписывайтесь[А-Яа-я\s]*/gi, '')
    .replace(/Читайте нас[А-Яа-я\s]*/gi, '')
    .replace(/©.*$/gi, '')
    .replace(/Читать далее.*$/gi, '')
    .replace(/Подробнее.*$/gi, '')
    .replace(/Смотрите также.*$/gi, '')
    .replace(/Источник:.*$/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
  return removeAllDots(cleaned)
}

// -------------------------------------------
// Для даты
function parseDate(dateStr?: string): Date {
  if (!dateStr) return new Date()
  const d = new Date(dateStr)
  return isNaN(d.getTime()) ? new Date() : d
}

// -------------------------------------------
// Для картинок
function isValidImageUrl(url: string): boolean {
  if (!url) return false
  try {
    new URL(url)
    return /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url)
      || url.includes('/image/') || url.includes('/img/') || url.includes('/photo/')
  } catch {
    return false
  }
}

function extractImageFromRssItem(item: any): string | undefined {
  try {
    if (item['media:content']?.['@_url'] && isValidImageUrl(item['media:content']['@_url']))
      return item['media:content']['@_url']
    if (item['media:thumbnail']?.['@_url'] && isValidImageUrl(item['media:thumbnail']['@_url']))
      return item['media:thumbnail']['@_url']
    if (item.enclosure?.['@_url'] && isValidImageUrl(item.enclosure['@_url']))
      return item.enclosure['@_url']
    const content = item['content:encoded'] || item.description || ''
    const imgMatch = content.match(/<img[^>]+src=["']([^"']+)["'][^>]*>/i)
    if (imgMatch?.[1] && isValidImageUrl(imgMatch[1]))
      return imgMatch[1]
  } catch {
    return undefined
  }
  return undefined
}

// -------------------------------------------
// Получение самостоятельного описания (summary/description)
function getStandaloneDescription(item: any, title: string): string {
  const sources = [
    item['content:encoded'],
    item.description,
    item.summary,
    item.content,
    item['content'],
    item['summary'],
    item['text']
  ]
  let best = ''
  for (const src of sources) {
    if (src && typeof src === 'string') {
      let cleaned = cleanHtml(src)
      // Удаляем заголовок из начала description, если он там есть
      if (cleaned.startsWith(title)) {
        cleaned = cleaned.slice(title.length).trim()
      }
      // Если первое предложение совпадает c title — убираем
      const firstSentenceEnd = cleaned.indexOf('.') !== -1 ? cleaned.indexOf('.') + 1 : cleaned.length
      const firstSentence = cleaned.slice(0, firstSentenceEnd).trim()
      if (firstSentence === title || firstSentence.toLowerCase() === title.toLowerCase()) {
        cleaned = cleaned.slice(firstSentenceEnd).trim()
      }
      // Сводка должна быть самостоятельной, НЕ короткой и не повторять заголовок
      if (
        cleaned.length > best.length &&
        !cleaned.toLowerCase().includes('редакция') &&
        !cleaned.toLowerCase().includes('источник') &&
        cleaned.length >= 20 &&
        cleaned !== title &&
        cleaned !== best
      ) {
        best = cleaned
      }
    }
  }
  return best
}

// -------------------------------------------
export async function parseRSSFeed(url: string, sourceId: number): Promise<ParsedNewsItem[]> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; NewsBot/1.0)',
        'Accept': 'application/rss+xml, application/xml, text/xml'
      }
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)

    const xmlText = await response.text()
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: '@_',
      textNodeName: '#text'
    })
    const result = parser.parse(xmlText)
    const channel = result.rss?.channel || result.feed
    if (!channel) throw new Error('Invalid RSS')

    const rawItems = Array.isArray(channel.item) ? channel.item :
      channel.item ? [channel.item] :
      Array.isArray(channel.entry) ? channel.entry :
      channel.entry ? [channel.entry] : []
    const parsedItems: ParsedNewsItem[] = []

    // Если нужна ВСЯ лента (все новости) - убери .slice(0, 50) и используй просто rawItems
    for (const item of rawItems) {
      try {
        const titleRaw = item.title?.['#text'] || item.title || ''
        const title = removeAllDots(cleanHtml(titleRaw) || 'Без заголовка')
        const link = item.link?.['@_href'] || item.link || item.guid || ''
        const description = getStandaloneDescription(item, title)
        const pubDate = parseDate(item.pubDate || item.published || item['dc:date'])
        const imageUrl = extractImageFromRssItem(item)
        const contentHash = createHash('md5').update(title + link + description).digest('hex')

        // Только если описание самостоятельное, не повторяет title и нормальной длины
        if (title && link && description && title.length > 3 && description.length > 10) {
          parsedItems.push({
            title,
            link,
            description,
            pubDate,
            contentHash,
            sourceId,
            imageUrl
          })
        }
      } catch {
        // Пропускаем плохие элементы
      }
    }
    return parsedItems
  } catch {
    return []
  }
}

// -------------------------------------------
export async function getAllActiveSources(): Promise<NewsSource[]> {
  try {
    const { data, error } = await supabase
      .from('news_sources')
      .select('*')
      .eq('enabled', true)
      .order('created_at', { ascending: true })
    if (error) return []
    return data || []
  } catch {
    return []
  }
}
