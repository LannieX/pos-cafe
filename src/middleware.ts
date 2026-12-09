import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value
  const hasSession = Boolean(token && token !== 'mock_token_value')
  const { pathname } = request.nextUrl

  if (!hasSession && pathname !== '/login') {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (hasSession && pathname === '/login') {
    return NextResponse.redirect(new URL('/main/order', request.url)) 
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico and brand-mark.svg (public brand artwork)
     * - manifest.webmanifest, apple-icon.png, and app-icons/ (home screen installation)
     * - bg/ (public artwork used on the sign-in page)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|brand-mark.svg|manifest\\.webmanifest$|apple-icon\\.png$|app-icons/|bg/).*)',
  ],
}
