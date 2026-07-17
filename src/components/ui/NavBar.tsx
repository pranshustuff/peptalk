import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'

import Link from "next/link";

export default function Navbar() {
  return (
    <header className="flex items-center justify-between p-4">
      <Link className="text-1xl font-bold tracking-tighter sm:text-2xl md:text-3xl" href="/">PepTalk</Link>
      <header className="flex justify-end items-center p-4 gap-4 h-16">
            <Show when="signed-out">
              <SignInButton />
              <SignUpButton>
                <button className="bg-[#6c47ff] text-white rounded-full font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 cursor-pointer">
                  Sign Up
                </button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <Link href="/dashboard">Dashboard</Link>
              <UserButton />
            </Show>
      </header>
    </header>
  );
}