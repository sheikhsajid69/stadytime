import { NextResponse } from 'next/server';
import { getSubjectById, createNote } from '@/lib/db';
import { uploadFile } from '@/lib/storage';
import { ALLOWED_EXTENSIONS, MIME_MAP } from '@/types';
import type { FileExtension } from '@/types';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const subjectId = formData.get('subject_id') as string | null;

    if (!file || !subjectId) {
      return NextResponse.json(
        { error: 'File and subject_id are required fields.' },
        { status: 400 }
      );
    }

    // Get file name and extension
    const filename = file.name;
    const lastDotIndex = filename.lastIndexOf('.');
    if (lastDotIndex === -1) {
      return NextResponse.json(
        { error: 'File has no extension.' },
        { status: 400 }
      );
    }

    const fileExtension = filename.substring(lastDotIndex).toLowerCase() as FileExtension;

    // Validate extension
    if (!ALLOWED_EXTENSIONS.includes(fileExtension)) {
      return NextResponse.json(
        { error: `File type not allowed. Allowed types: ${ALLOWED_EXTENSIONS.join(', ')}` },
        { status: 400 }
      );
    }

    // Fetch subject to get the slug for directory path
    const subject = await getSubjectById(subjectId);
    if (!subject) {
      return NextResponse.json(
        { error: 'Subject not found.' },
        { status: 404 }
      );
    }

    // Convert file to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Prepare target path: "subject-slug/filename"
    const cleanFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${subject.slug}/${Date.now()}_${cleanFilename}`;
    const mimeType = MIME_MAP[fileExtension] || 'application/octet-stream';

    // Upload to Supabase Storage
    await uploadFile(storagePath, buffer, mimeType);

    // Save metadata in Postgres DB
    const note = await createNote({
      subject_id: subjectId,
      filename: filename,
      file_extension: fileExtension,
      file_path: storagePath,
      file_size: file.size,
      mime_type: mimeType,
    });

    return NextResponse.json(note);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Upload failed.' },
      { status: 500 }
    );
  }
}
