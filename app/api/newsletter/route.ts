import { NextResponse } from 'next/server';
import { getNewsletterPosts, createNewsletterPost } from '@/lib/db';

export async function GET() {
  try {
    const posts = await getNewsletterPosts();
    return NextResponse.json(posts);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch posts.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, body: markdownBody, published_date } = body;

    if (!title || !markdownBody) {
      return NextResponse.json(
        { error: 'Title and body are required.' },
        { status: 400 }
      );
    }

    const post = await createNewsletterPost({
      title,
      body: markdownBody,
      published_date: published_date || undefined,
    });

    return NextResponse.json(post);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create post.' },
      { status: 500 }
    );
  }
}
