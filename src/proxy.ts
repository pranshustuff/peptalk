import { clerkMiddleware } from '@clerk/nextjs/server'

export default clerkMiddleware()

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
    // Always run for Clerk-specific frontend API routes
    '/__clerk/(.*)',
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // If the 'userID' cookie for a guest is already present, we can continue.
  if (request.cookies.has('userID')) {
    return NextResponse.next();
  }

  // If the cookie is not present, generate a new ID.
  const newGuestId = crypto.randomUUID();

  // Clone the request headers and set a new cookie for the current request.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.append('Cookie', `userID=${newGuestId}`);

  // Create a response that will pass the new cookie to the browser for subsequent requests.
  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.cookies.set('userID', newGuestId);

  return response
}