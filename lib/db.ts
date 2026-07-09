import { createClient } from '@/lib/supabase';
import type {
  Subject,
  CreateSubject,
  UpdateSubject,
  Note,
  NewsletterPost,
  CreateNewsletterPost,
  UpdateNewsletterPost,
  Reference,
  CreateReference,
  UpdateReference,
} from '@/types';

// ─── Subjects ───

export async function getSubjects(): Promise<Subject[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('subjects')
    .select('*')
    .order('name', { ascending: true });

  if (error) throw new Error(error.message);
  return data as Subject[];
}

export async function getSubjectById(id: string): Promise<Subject> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('subjects')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw new Error(error.message);
  return data as Subject;
}

export async function createSubject(input: CreateSubject): Promise<Subject> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('subjects')
    .insert(input)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Subject;
}

export async function updateSubject(id: string, input: UpdateSubject): Promise<Subject> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('subjects')
    .update(input)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Subject;
}

export async function deleteSubject(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from('subjects').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ─── Notes ───

export async function getNotes(subjectId?: string): Promise<Note[]> {
  const supabase = createClient();
  let query = supabase
    .from('notes')
    .select('*, subject:subjects(*)')
    .order('created_at', { ascending: false });

  if (subjectId) {
    query = query.eq('subject_id', subjectId);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as Note[];
}

export async function getNoteById(id: string): Promise<Note> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('notes')
    .select('*, subject:subjects(*)')
    .eq('id', id)
    .single();

  if (error) throw new Error(error.message);
  return data as Note;
}

export async function createNote(input: {
  subject_id: string;
  filename: string;
  file_extension: string;
  file_path: string;
  file_size: number;
  mime_type: string;
}): Promise<Note> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('notes')
    .insert(input)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Note;
}

export async function deleteNote(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from('notes').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ─── Newsletter Posts ───

export async function getNewsletterPosts(): Promise<NewsletterPost[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('newsletter_posts')
    .select('*')
    .order('published_date', { ascending: false });

  if (error) throw new Error(error.message);
  return data as NewsletterPost[];
}


export async function createNewsletterPost(input: CreateNewsletterPost): Promise<NewsletterPost> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('newsletter_posts')
    .insert(input)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as NewsletterPost;
}

export async function updateNewsletterPost(
  id: string,
  input: UpdateNewsletterPost
): Promise<NewsletterPost> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('newsletter_posts')
    .update(input)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as NewsletterPost;
}

export async function deleteNewsletterPost(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from('newsletter_posts').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ─── References ───

export async function getReferences(subjectId?: string): Promise<Reference[]> {
  const supabase = createClient();
  let query = supabase
    .from('study_references')
    .select('*, subject:subjects(*)')
    .order('created_at', { ascending: false });

  if (subjectId) {
    query = query.eq('subject_id', subjectId);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as Reference[];
}


export async function createReference(input: CreateReference): Promise<Reference> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('study_references')
    .insert(input)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Reference;
}

export async function updateReference(
  id: string,
  input: UpdateReference
): Promise<Reference> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('study_references')
    .update(input)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Reference;
}

export async function deleteReference(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from('study_references').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
