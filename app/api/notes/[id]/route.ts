import { NextResponse } from 'next/server';
import { getNoteById, deleteNote } from '@/lib/db';
import { getFileBuffer, deleteFile } from '@/lib/storage';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const download = searchParams.get('download') === 'true';

    // Retrieve note metadata
    const note = await getNoteById(id);
    if (!note) {
      return NextResponse.json({ error: 'Note not found.' }, { status: 404 });
    }

    // Download buffer from storage
    const buffer = await getFileBuffer(note.file_path);

    const headers = new Headers();
    headers.set('Content-Type', note.mime_type || 'application/octet-stream');

    if (download) {
      headers.set(
        'Content-Disposition',
        `attachment; filename="${encodeURIComponent(note.filename)}"`
      );
    } else {
      headers.set(
        'Content-Disposition',
        `inline; filename="${encodeURIComponent(note.filename)}"`
      );
    }

    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to serve file.' },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const note = await getNoteById(id);
    if (!note) {
      return NextResponse.json({ error: 'Note not found.' }, { status: 404 });
    }

    // Delete from Supabase Storage first
    try {
      await deleteFile(note.file_path);
    } catch (storageError) {
      console.error('Failed to delete file from storage:', storageError);
      // We can continue to delete from DB even if file in storage is already gone
    }

    // Delete database entry
    await deleteNote(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete note.' },
      { status: 500 }
    );
  }
}
