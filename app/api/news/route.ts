import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { supabase } = await import('@/lib/supabase')
    const { searchParams } = new URL(request.url)
    
    const query = searchParams.get('q')
    const limit = parseInt(searchParams.get('limit') || '25')
    
    let dbQuery = supabase
      .from('news_items')
      .select(`
        *,
        news_sources!inner (
          id,
          name,
          category,
          enabled
        )
      `)
      .eq('news_sources.enabled', true) // КРИТИЧНО: Только включенные источники
      .order('pub_date', { ascending: false })
      .limit(limit)
    
    if (query && query.trim()) {
      dbQuery = dbQuery.or(
        `title.ilike.%${query}%,description.ilike.%${query}%,summary.ilike.%${query}%`
      )
    }
    
    const { data: items, error } = await dbQuery
    
    if (error) throw error
    
    return NextResponse.json({
      items: items || [],
      count: items?.length || 0,
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    console.error('Error fetching news:', error)
    return NextResponse.json({ error: 'Failed to fetch news' }, { status: 500 })
  }
}