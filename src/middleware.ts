import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/login', '/signup'];

export function middleware(req: NextRequest) {
  console.log('Middleware running for path:', req.nextUrl.pathname);
  const sessionId = req.cookies.get('user_brownie_session')?.value;
  const { pathname } = req.nextUrl;

  const isPublic = PUBLIC_PATHS.some(path => pathname.startsWith(path));
  
  if (!isPublic && !sessionId) {
    const url = req.nextUrl.clone();
    url.pathname = '/login'
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
};

// regexx to matches all paths except for API's & Next.js build's
export const config = {
  matcher: [
    '/',
    '/login',
    '/((?!_next|api|favicon.ico).*)'
  ]
};
