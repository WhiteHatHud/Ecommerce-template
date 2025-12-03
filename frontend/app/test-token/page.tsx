'use client'

import { useAuth, useUser } from '@clerk/nextjs'
import { useState } from 'react'

export default function TestTokenPage() {
  const { getToken, isLoaded, isSignedIn } = useAuth()
  const { user } = useUser()
  const [token, setToken] = useState<string>('')
  const [testResult, setTestResult] = useState<any>(null)

  const fetchToken = async () => {
    const jwt = await getToken()
    if (jwt) {
      setToken(jwt)
    }
  }

  const testEndpoint = async (endpoint: string) => {
    try {
      const jwt = await getToken()
      const response = await fetch(`http://localhost:8000${endpoint}`, {
        headers: {
          'Authorization': `Bearer ${jwt}`
        }
      })
      const data = await response.json()
      setTestResult({ endpoint, status: response.status, data })
    } catch (error: any) {
      setTestResult({ endpoint, error: error.message })
    }
  }

  if (!isLoaded) {
    return <div className="p-8">Loading...</div>
  }

  if (!isSignedIn) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-4">Not Signed In</h1>
        <p>Please sign in to test the API endpoints.</p>
        <a href="/sign-in" className="text-blue-600 underline">Go to Sign In</a>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">API Testing Dashboard</h1>

      {/* User Info */}
      <div className="mb-8 p-4 bg-gray-100 rounded">
        <h2 className="text-xl font-semibold mb-2">User Info</h2>
        <p><strong>User ID:</strong> {user?.id}</p>
        <p><strong>Email:</strong> {user?.primaryEmailAddress?.emailAddress}</p>
      </div>

      {/* Get JWT Token */}
      <div className="mb-8">
        <button
          onClick={fetchToken}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Get JWT Token
        </button>

        {token && (
          <div className="mt-4 p-4 bg-green-50 rounded border border-green-200">
            <p className="font-semibold mb-2">JWT Token (copy this for testing):</p>
            <textarea
              readOnly
              value={token}
              className="w-full p-2 font-mono text-sm border rounded"
              rows={4}
              onClick={(e) => e.currentTarget.select()}
            />
          </div>
        )}
      </div>

      {/* Test Endpoints */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Test Endpoints</h2>
        <div className="space-y-2">
          <button
            onClick={() => testEndpoint('/api/user/me')}
            className="block w-full text-left px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
          >
            Test: GET /api/user/me
          </button>
          <button
            onClick={() => testEndpoint('/api/cart')}
            className="block w-full text-left px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
          >
            Test: GET /api/cart
          </button>
        </div>
      </div>

      {/* Test Results */}
      {testResult && (
        <div className="mb-8 p-4 bg-gray-100 rounded">
          <h2 className="text-xl font-semibold mb-2">Test Result</h2>
          <p><strong>Endpoint:</strong> {testResult.endpoint}</p>
          <p><strong>Status:</strong> {testResult.status}</p>
          <pre className="mt-2 p-2 bg-white rounded text-sm overflow-auto">
            {JSON.stringify(testResult.data || testResult.error, null, 2)}
          </pre>
        </div>
      )}

      {/* cURL Examples */}
      {token && (
        <div className="mb-8 p-4 bg-yellow-50 rounded border border-yellow-200">
          <h2 className="text-xl font-semibold mb-2">cURL Examples</h2>
          <p className="text-sm mb-2">Copy these commands to test in terminal:</p>

          <div className="mb-4">
            <p className="font-semibold text-sm mb-1">Test /api/user/me:</p>
            <pre className="p-2 bg-white rounded text-xs overflow-auto">
{`curl -X GET http://localhost:8000/api/user/me \\
  -H "Authorization: Bearer ${token}"`}
            </pre>
          </div>

          <div className="mb-4">
            <p className="font-semibold text-sm mb-1">Test /api/cart:</p>
            <pre className="p-2 bg-white rounded text-xs overflow-auto">
{`curl -X GET http://localhost:8000/api/cart \\
  -H "Authorization: Bearer ${token}"`}
            </pre>
          </div>

          <div>
            <p className="font-semibold text-sm mb-1">Test /api/courses (no auth needed):</p>
            <pre className="p-2 bg-white rounded text-xs overflow-auto">
{`curl -X GET http://localhost:8000/api/courses`}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}
