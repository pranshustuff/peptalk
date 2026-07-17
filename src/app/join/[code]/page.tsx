type JoinPageProps = {
  params: {
    code: string;
  };
};

export default async function JoinCodePage({ params }: JoinPageProps) {
  const {code} = await params;
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="container mx-auto flex flex-col items-center justify-center gap-6 text-center">
        <h1 className="text-4xl font-bold">Joining Room</h1>
        <p className="rounded-md bg-gray-100 p-4 font-mono text-2xl dark:bg-gray-800">
          {code}
        </p>
      </div>
    </main>
  );
}
