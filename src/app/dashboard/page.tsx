import { auth, currentUser} from '@clerk/nextjs/server'
import Navbar from '@/components/ui/NavBar'

export default async function Dashboard() {
  auth.protect()

  const user = await currentUser()
  if (!user) return null

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex min-h-screen items-center justify-center">
        <h1 className="text-4xl font-bold">Dash User: {user.id} {user.firstName}</h1>
      </main>
    </div>
  );
}
