import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';

export async function GET() {
  try {
    const supabase = createClient();

    const [subjectsRes, notesRes, newsletterRes, referencesRes] = await Promise.all([
      supabase.from('subjects').select('*', { count: 'exact', head: true }),
      supabase.from('notes').select('*', { count: 'exact', head: true }),
      supabase.from('newsletter_posts').select('*', { count: 'exact', head: true }),
      supabase.from('study_references').select('*', { count: 'exact', head: true }),
    ]);

    if (subjectsRes.error) throw subjectsRes.error;
    if (notesRes.error) throw notesRes.error;
    if (newsletterRes.error) throw newsletterRes.error;
    if (referencesRes.error) throw referencesRes.error;

    return NextResponse.json({
      subjects: subjectsRes.count || 0,
      notes: notesRes.count || 0,
      newsletter: newsletterRes.count || 0,
      references: referencesRes.count || 0,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch statistics.' },
      { status: 500 }
    );
  }
}
