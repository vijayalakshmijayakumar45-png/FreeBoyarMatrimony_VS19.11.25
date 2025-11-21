import Link from 'next/link'
export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0d0d0d] to-[#1b1b1b] flex items-center justify-center">
      <div className="text-center text-white">
        <h1 className="text-4xl font-semibold mb-6">FreeBoyarMatrimony</h1>
        <p className="mb-8">Create your matrimonial profile in 5 seconds.</p>
        <div className="flex gap-4 justify-center">
          <Link href="/signup" className="px-6 py-3 bg-gradient-to-r from-[#7c3aed] to-[#a78bfa] rounded-full shadow-lg">Sign Up</Link>
        </div>
      </div>
    </main>
  )
}
