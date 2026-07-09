import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const SESSION_COOKIE_NAME = 'session';
const SESSION_SECRET = process.env.SESSION_SECRET || 'change-me-to-a-random-32-char-string';
const encodedKey = new TextEncoder().encode(SESSION_SECRET);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ─── 1. Route Checking ───
  const isAdminRoute = pathname.startsWith('/admin');
  const isApiRoute = pathname.startsWith('/api');
  const isApiAuthRoute = pathname.startsWith('/api/auth');

  // If it's not an admin route or API route, bypass
  if (!isAdminRoute && !isApiRoute) {
    return NextResponse.next();
  }

  // ─── 2. Auth Session Check ───
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  let isAuthenticated = false;

  if (token) {
    try {
      await jwtVerify(token, encodedKey, {
        algorithms: ['HS256'],
      });
      isAuthenticated = true;
    } catch (e) {
      // Token is invalid/expired
    }
  }

  // ─── 3. Admin Pages Protection ───
  if (isAdminRoute) {
    if (!isAuthenticated) {
      const loginUrl = new URL('/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // ─── 4. API Routes Protection ───
  if (isApiRoute && !isApiAuthRoute) {
    const method = request.method;
    // Allow public GET requests, protect mutations (POST, PUT, DELETE)
    if (method !== 'GET') {
      if (!isAuthenticated) {
        return NextResponse.json(
          { error: 'Unauthorized. Admin session required.' },
          { status: 401 }
        );
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
};
