import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export default clerkMiddleware(async (auth, request: NextRequest) => {
  const { userId } = await auth();

  // If user is authenticated or already has a guest userID, do nothing.
  if (userId || request.cookies.has('userID')) {
    return NextResponse.next();
  }

  // If it's a guest and no cookie, generate a new ID.
  const newGuestId = crypto.randomUUID();

  // Clone the request headers and set a new cookie for the current request.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.append('Cookie', `userID=${newGuestId}`);

  // Create a response that will pass the new cookie to the browser for subsequent requests.
  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.cookies.set('userID', newGuestId);

  return response;
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
    // Always run for Clerk-specific frontend API routes
    '/__clerk/(.*)',
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}