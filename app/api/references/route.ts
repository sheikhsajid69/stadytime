import { NextResponse } from 'next/server';
import { getReferences, createReference } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const subjectId = searchParams.get('subject_id') || undefined;
    const references = await getReferences(subjectId);
    return NextResponse.json(references);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch references.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { subject_id, title, type, url, embed_code, thumbnail_url } = body;

    if (!subject_id || !title || !type || !url) {
      return NextResponse.json(
        { error: 'subject_id, title, type, and url are required fields.' },
        { status: 400 }
      );
    }

    const ref = await createReference({
      subject_id,
      title,
      type,
      url,
      embed_code: embed_code || null,
      thumbnail_url: thumbnail_url || null,
    });

    return NextResponse.json(ref);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create reference.' },
      { status: 500 }
    );
  }
}
