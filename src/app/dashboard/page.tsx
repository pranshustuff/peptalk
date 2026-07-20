import { auth, currentUser} from '@clerk/nextjs/server'
import Navbar from '@/components/ui/NavBar'
import Button from '@/components/ui/Button'
import { createRoomAction } from './createRoom'

export default async function Dashboard() {
  auth.protect()

  const user = await currentUser()
  if (!user) return null

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
        <main className="flex flex-1 flex-col items-center justify-center gap-10">
          <h1 className="text-4xl font-bold">Dash User: {user.firstName}</h1>
          <form action={createRoomAction}>
          <Button>Create Room</Button>
        </form>
      </main>
    </div>
  );
}
