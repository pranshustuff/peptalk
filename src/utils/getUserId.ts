import { currentUser } from "@clerk/nextjs/server";
import { cookies } from "next/headers";

export default async function getCurrentUserId(){
  // 1. Try to get user from Clerk for authenticated users
  const user = await currentUser();
  if (user) {
    return user.id;
  }

  // 2. For guests, get the ID from cookies.
  // The middleware is responsible for setting this cookie if it doesn't exist.
  // Using `await` here can cause issues with Next.js's static analysis for Server Components.
  const cookieStore = await cookies();
  const guestId = cookieStore.get("userID")?.value;
  return guestId;
}
