
import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('favorites')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Ошибка получения избранных:', error)
      return NextResponse.json({ error: 'Ошибка получения избранных' }, { status: 500 })
    }

    return NextResponse.json({ favorites: data || [] })
  } catch (error) {
    console.error('Серверная ошибка:', error)
    return NextResponse.json({ error: 'Серверная ошибка' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { title, summary, link, pubDate, sourceName, category, imageUrl } = await request.json()

    if (!title || !link) {
      return NextResponse.json({ error: 'Название и ссылка обязательны' }, { status: 400 })
    }

    // Проверяем, не существует ли уже такая избранная новость
    const { data: existing, error: checkError } = await supabase
      .from('favorites')
      .select('id')
      .eq('link', link)
      .single()

    if (existing) {
      return NextResponse.json({ error: 'Новость уже в избранном' }, { status: 409 })
    }

    const { data, error } = await supabase
      .from('favorites')
      .insert({
        title,
        summary,
        link,
        pub_date: pubDate,
        source_name: sourceName,
        category,
        image_url: imageUrl,
        created_at: new Date().toISOString()
      })
      .select()

    if (error) {
      console.error('Ошибка добавления в избранное:', error)
      return NextResponse.json({ error: 'Ошибка добавления в избранное' }, { status: 500 })
    }

    return NextResponse.json({ message: 'Добавлено в избранное', favorite: data[0] })
  } catch (error) {
    console.error('Серверная ошибка:', error)
    return NextResponse.json({ error: 'Серверная ошибка' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const link = searchParams.get('link')

    if (!id && !link) {
      return NextResponse.json({ error: 'ID или ссылка обязательны' }, { status: 400 })
    }

    const query = supabase.from('favorites')

    if (id) {
      query.delete().eq('id', id)
    } else {
      query.delete().eq('link', link)
    }

    const { data, error } = await supabase
      .from('favorites')
      .delete() // или .insert(), .select(), .patch()

    if (error) {
      console.error('Ошибка удаления из избранного:', error)
      return NextResponse.json({ error: 'Ошибка удаления из избранного' }, { status: 500 })
    }

    // при insert() data — массив созданных записей; при delete() data — удалённые записи


    if (error) {
      console.error('Ошибка удаления из избранного:', error)
      return NextResponse.json({ error: 'Ошибка удаления из избранного' }, { status: 500 })
    }

    return NextResponse.json({ message: 'Удалено из избранного' })
  } catch (error) {
    console.error('Серверная ошибка:', error)
    return NextResponse.json({ error: 'Серверная ошибка' }, { status: 500 })
  }
}
