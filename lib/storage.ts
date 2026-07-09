import { createClient } from '@/lib/supabase';

const BUCKET = 'notes';

/**
 * Upload a file to Supabase Storage.
 * @param path - Storage path e.g. "math/chapter1.pdf"
 * @param file - File or Buffer to upload
 * @param contentType - MIME type
 * @returns The storage path of the uploaded file
 */
export async function uploadFile(
  path: string,
  file: File | Buffer,
  contentType: string
): Promise<string> {
  const supabase = createClient();

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, {
      contentType,
      upsert: true,
    });

  if (error) throw new Error(`Upload failed: ${error.message}`);
  return path;
}

/**
 * Download a file from Supabase Storage and return it as a Buffer.
 */
export async function getFileBuffer(path: string): Promise<Buffer> {
  const supabase = createClient();

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .download(path);

  if (error) throw new Error(`Download failed: ${error.message}`);

  const arrayBuffer = await data.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

/**
 * Delete a file from Supabase Storage.
 */
export async function deleteFile(path: string): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase.storage
    .from(BUCKET)
    .remove([path]);

  if (error) throw new Error(`Delete failed: ${error.message}`);
}

