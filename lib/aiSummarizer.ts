// lib/aiSummarizer.ts
const YANDEX_GPT_URL = 'https://llm.api.cloud.yandex.net/foundationModels/v1/completion'

// КРИТИЧНО: Функция полного удаления троеточий
function removeAllDots(text: string): string {
  if (!text) return text
  
  let cleaned = text
    .replace(/\.{2,}/g, '.') // Множественные точки
    .replace(/…/g, '.') // Символ многоточия
    .replace(/\.\s*\.\s*\./g, '.') // Разделенные троеточия
    .replace(/\s*\.\s*\.\s*/g, '. ') // Троеточия с пробелами
    
  // КРИТИЧНО: Убираем троеточие в конце
  while (cleaned.endsWith('...') || cleaned.endsWith('..')) {
    if (cleaned.endsWith('...')) {
      cleaned = cleaned.slice(0, -3).trim()
    } else if (cleaned.endsWith('..')) {
      cleaned = cleaned.slice(0, -2).trim()
    }
  }
  
  // Добавляем одну точку в конце если её нет
  if (!cleaned.endsWith('.') && !cleaned.endsWith('!') && !cleaned.endsWith('?')) {
    cleaned += '.'
  }
  
  return cleaned
}

// Очищает текст от мусора
function cleanText(text: string): string {
  if (!text) return ''
  
  return text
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
}

// Проверяет, не является ли сводка повтором заголовка
function isDuplicateOfTitle(summary: string, title: string): boolean {
  if (!summary || !title) return false
  
  const titleWords = title.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(' ')
    .filter(w => w.length > 3)
    .slice(0, 4)
  
  const summaryStart = summary.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .slice(0, 60)
  
  const matchingWords = titleWords.filter(word => summaryStart.includes(word))
  return matchingWords.length >= 2
}

// КРИТИЧНО: Проверяет что сводка ЗАВЕРШЕНА и НЕ СОКРАЩЕНА
function isCompleteSummary(text: string): boolean {
  if (!text || text.length < 50) return false
  
  // Проверяем что нет обрывов
  const hasIncompleteEnding = [
    'н...', 'и...', 'а...', 'о...', 'е...', // Обрывы на букву
    ', н', ', и', ', а', ', о', ', е',    // Обрывы после запятой
    ' н', ' и', ' а', ' о', ' е'          // Обрывы после пробела
  ].some(ending => text.toLowerCase().endsWith(ending))
  
  if (hasIncompleteEnding) return false
  
  // Проверяем что есть минимум 2 полных предложения
  const sentences = text.split(/[.!?]+/).filter((s: string) => s.trim().length > 10)
  if (sentences.length < 2) return false
  
  // Проверяем что нет шаблонных фраз
  const badPhrases = [
    'дополнительная информация',
    'подробности в источнике',
    'информация в источнике',
    'подробности события'
  ]
  
  if (badPhrases.some(phrase => text.toLowerCase().includes(phrase))) return false
  
  return true
}

// Создает ЗАВЕРШЕННУЮ полную сводку
function createCompleteSummary(text: string, title: string): string {
  if (!text) return title + '. Подробности уточняются.'
  
  let cleanedText = removeAllDots(cleanText(text))
  
  // Разбиваем на предложения АККУРАТНО
  const sentences = cleanedText
    .split(/[.!?]+/)
    .map((s: string) => s.trim())
    .filter((s: string) => s.length > 25) // Только ДЛИННЫЕ предложения
    .filter((s: string) => !s.toLowerCase().includes('канал rt'))
    .filter((s: string) => !s.toLowerCase().includes('telegram'))
    .filter((s: string) => !s.toLowerCase().includes('подписывайтесь'))
    .filter((s: string) => !s.toLowerCase().includes('дополнительная информация'))
    .filter((s: string) => !s.toLowerCase().includes('подробности в источнике'))
  
  // КРИТИЧНО: Берем до 3 ПОЛНЫХ предложений БЕЗ обрезки
  if (sentences.length >= 3) {
    const result = sentences.slice(0, 3).join('. ').trim() + '.'
    if (isCompleteSummary(result)) {
      return result
    }
  }
  
  if (sentences.length >= 2) {
    const result = sentences.slice(0, 2).join('. ').trim() + '.'
    if (isCompleteSummary(result)) {
      return result
    }
  }
  
  // Если нет хороших предложений - берем первые слова БЕЗ обрезки
  const words = cleanedText.split(' ')
  if (words.length > 30) {
    // Ищем окончание предложения ближе к концу
    for (let i = Math.min(words.length - 1, 50); i >= 25; i--) {
      if (words[i].endsWith('.') || words[i].endsWith('!') || words[i].endsWith('?')) {
        const result = words.slice(0, i + 1).join(' ')
        if (result.length > 50) {
          return result
        }
      }
    }
  }
  
  // В крайнем случае - создаем из заголовка
  return title + '. Информация будет дополнена.'
}

export async function summarizeNews(
  title: string, 
  description: string
): Promise<string> {
  const cleanDescription = cleanText(description)
  
  if (cleanDescription.length < 100) {
    return createCompleteSummary(description, title)
  }

  const prompt = `Создай ПОЛНУЮ информативную сводку новости из 2-3 ЗАВЕРШЕННЫХ предложений:

Заголовок: "${title}"
Полный текст: "${cleanDescription}"

КРИТИЧНО - ЗАВЕРШЕННОСТЬ:
- 2-3 ПОЛНЫХ завершенных предложения без обрывов
- НЕ обрезай предложения на середине слова
- НЕ начинай словами из заголовка
- НЕ повторяй заголовок
- Включай ВСЕ важные детали из текста
- НЕ используй троеточия (...)
- НЕ добавляй "подробности в источнике" и подобное
- Имена, цифры, даты, места из текста
- НЕ пиши "я не могу", "давайте поговорим"

ПРИМЕР ХОРОШЕЙ СВОДКИ:
"Режиссёр планирует начать съемки нового фильма 'Зима' в декабре 2024 года в Москве с бюджетом 50 миллионов рублей. Проект получил финансирование от крупной киностудии и будет снят в жанре драмы с участием известных актеров. Премьера запланирована на лето 2025 года в российском прокате."

Создай ЗАВЕРШЕННУЮ сводку:`

  try {
    if (!process.env.YANDEX_GPT_API_KEY || !process.env.YANDEX_FOLDER_ID) {
      return createCompleteSummary(cleanDescription, title)
    }

    const response = await fetch(YANDEX_GPT_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Api-Key ${process.env.YANDEX_GPT_API_KEY}`,
        'Content-Type': 'application/json',
        'x-folder-id': process.env.YANDEX_FOLDER_ID
      } as Record<string, string>,
      body: JSON.stringify({
        modelUri: `gpt://${process.env.YANDEX_FOLDER_ID}/yandexgpt-lite/latest`,
        completionOptions: {
          stream: false,
          temperature: 0.1,
          maxTokens: 600 // Увеличиваем для полных сводок
        },
        messages: [
          {
            role: 'system',
            text: 'Ты редактор новостей. Создавай ЗАВЕРШЕННЫЕ информативные сводки БЕЗ обрезки и БЕЗ шаблонных фраз. Никогда не обрывай предложения.'
          },
          {
            role: 'user',
            text: prompt
          }
        ]
      })
    })

    if (!response.ok) {
      return createCompleteSummary(cleanDescription, title)
    }

    const data = await response.json()
    let aiSummary = data.result?.alternatives?.[0]?.message?.text?.trim()

    if (!aiSummary || aiSummary.length < 50) {
      return createCompleteSummary(cleanDescription, title)
    }

    // Проверяем на отказы ИИ
    const refusalPhrases = [
      'я не могу', 'не могу обсуждать', 'давайте поговорим',
      'извините', 'к сожалению'
    ]

    if (refusalPhrases.some(phrase => aiSummary.toLowerCase().includes(phrase))) {
      return createCompleteSummary(cleanDescription, title)
    }

    // Очищаем от троеточий и шаблонных фраз
    aiSummary = removeAllDots(aiSummary)
      .replace(/дополнительная информация в источнике/gi, '')
      .replace(/подробности в источнике/gi, '')
      .replace(/информация в источнике/gi, '')
      .replace(/подробности события/gi, '')
      .trim()
    
    // КРИТИЧНО: Проверяем что не повторяет заголовок
    if (isDuplicateOfTitle(aiSummary, title)) {
      return createCompleteSummary(cleanDescription, title)
    }
    
    // КРИТИЧНО: Проверяем ЗАВЕРШЕННОСТЬ сводки
    if (!isCompleteSummary(aiSummary)) {
      return createCompleteSummary(cleanDescription, title)
    }
    
    return aiSummary

  } catch (error) {
    return createCompleteSummary(cleanDescription, title)
  }
}

export async function processSummariesBatch(contentHashes: string[]) {
  if (contentHashes.length === 0) return

  try {
    const { supabase } = await import('./supabase')
    
    // Обрабатываем БЫСТРО по 10 новостей за раз
    const BATCH_SIZE = 10
    
    for (let i = 0; i < contentHashes.length; i += BATCH_SIZE) {
      const batchHashes = contentHashes.slice(i, i + BATCH_SIZE)
      
      const { data: items } = await supabase
        .from('news_items')
        .select('content_hash, title, description')
        .in('content_hash', batchHashes)

      if (!items || items.length === 0) continue

      // Обрабатываем параллельно
      const summaryPromises = items.map(async (item) => {
        try {
          const summary = await summarizeNews(item.title, item.description)
          
          await supabase
            .from('news_items')
            .update({ summary })
            .eq('content_hash', item.content_hash)

        } catch (itemError) {
          // При ошибке оставляем без сводки
        }
      })

      await Promise.all(summaryPromises)
      
      // Небольшая пауза между батчами
      await new Promise(resolve => setTimeout(resolve, 1000))
    }

  } catch (error) {
    // Тихо обрабатываем ошибки
  }
}