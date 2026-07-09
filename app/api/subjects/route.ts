import { NextResponse } from 'next/server';
import { getSubjects, createSubject } from '@/lib/db';

export async function GET() {
  try {
    const subjects = await getSubjects();
    return NextResponse.json(subjects);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch subjects.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, slug, description, icon, color } = body;

    if (!name || !slug) {
      return NextResponse.json(
        { error: 'Name and slug are required.' },
        { status: 400 }
      );
    }

    const newSubject = await createSubject({
      name,
      slug,
      description: description || null,
      icon: icon || 'book',
      color: color || '#6366f1',
    });

    return NextResponse.json(newSubject);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create subject.' },
      { status: 500 }
    );
  }
}
