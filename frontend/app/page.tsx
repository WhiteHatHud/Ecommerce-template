import { SignedIn, SignedOut, UserButton } from '@clerk/nextjs'
import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Hud Courses Platform</h1>
          <div className="flex gap-4 items-center">
            <SignedIn>
              <Link href="/test-token" className="text-blue-600 hover:underline">
                Test API
              </Link>
              <UserButton />
            </SignedIn>
            <SignedOut>
              <Link href="/sign-in" className="px-4 py-2 bg-blue-600 text-white rounded">
                Sign In
              </Link>
              <Link href="/sign-up" className="px-4 py-2 bg-green-600 text-white rounded">
                Sign Up
              </Link>
            </SignedOut>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6">
          <SignedIn>
            <div className="p-6 bg-green-50 rounded border border-green-200">
              <h2 className="text-xl font-semibold mb-2">✅ You're signed in!</h2>
              <p className="mb-4">You can now test the backend API endpoints.</p>
              <Link
                href="/test-token"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Go to API Testing Dashboard
              </Link>
            </div>
          </SignedIn>

          <SignedOut>
            <div className="p-6 bg-yellow-50 rounded border border-yellow-200">
              <h2 className="text-xl font-semibold mb-2">Welcome!</h2>
              <p className="mb-4">Sign in to test the backend API endpoints with authentication.</p>
              <div className="flex gap-4">
                <Link
                  href="/sign-in"
                  className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="px-6 py-3 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  Sign Up
                </Link>
              </div>
            </div>
          </SignedOut>

          <div className="p-6 bg-gray-50 rounded">
            <h2 className="text-xl font-semibold mb-2">Backend Status</h2>
            <p className="mb-2">Backend API: <code className="bg-gray-200 px-2 py-1 rounded">http://localhost:8000</code></p>
            <p>API Docs: <a href="http://localhost:8000/docs" target="_blank" className="text-blue-600 hover:underline">http://localhost:8000/docs</a></p>
          </div>
        </div>
      </div>
    </div>
  )
}
