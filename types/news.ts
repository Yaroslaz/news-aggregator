export interface NewsSource {
  id: number
  name: string
  url: string
  category: string
  enabled: boolean
  created_at: string
}

export interface NewsItem {
  id: number
  source_id: number
  title: string
  link: string
  description: string
  summary?: string
  pub_date: string
  content_hash: string
  created_at: string
  image_url?: string | null
  news_sources?: NewsSource
}

export interface ParsedNewsItem {
  title: string
  link: string
  description: string
  pubDate: Date
  contentHash: string
  sourceId: number
  imageUrl?: string | null
}
