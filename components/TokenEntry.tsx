'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/AppContext';
import { validateToken } from '@/lib/gmail';

export default function TokenEntry() {
  const { setToken } = useApp();
  const router = useRouter();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleConnect() {
    if (!value.trim()) {
      setError('Please paste your access token.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await validateToken(value.trim());
      setToken(value.trim());
      router.push('/scan');
    } catch (e: unknown) {
      const err = e as { status?: number };
      if (err?.status === 401) {
        setError('Token is invalid or expired. Please get a fresh token.');
      } else {
        setError('Failed to connect. Check your network and try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4">
      <div className="w-full max-w-lg">
        <h1 className="text-3xl font-bold mb-2 text-white">Gmail Unsubscribe Helper</h1>
        <p className="text-gray-400 mb-8">Clean your inbox in minutes — no sign-up required.</p>

        <label className="block text-sm font-medium text-gray-300 mb-2">
          Paste your Gmail Access Token
        </label>
        <textarea
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none h-28"
          placeholder="ya29.a0..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <p className="text-xs text-gray-500 mt-2 mb-4">
          Get a token from{' '}
          <a
            href="https://developers.google.com/oauthplayground"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 underline"
          >
            Google OAuth Playground
          </a>{' '}
          with the <code className="bg-gray-800 px-1 rounded">gmail.modify</code> scope. Tokens last ~1 hour.
        </p>

        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        <button
          onClick={handleConnect}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition-colors"
        >
          {loading ? 'Connecting…' : 'Connect & Scan'}
        </button>

        <div className="mt-8 bg-gray-900 rounded-lg p-4 text-sm text-gray-400">
          <p className="font-medium text-gray-300 mb-2">How to get a token:</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Go to Google OAuth Playground (link above)</li>
            <li>Select scope: <code className="bg-gray-800 px-1 rounded">https://www.googleapis.com/auth/gmail.modify</code></li>
            <li>Click <strong>Authorize APIs</strong> and sign in</li>
            <li>Click <strong>Exchange authorization code for tokens</strong></li>
            <li>Copy the <strong>Access token</strong> and paste it above</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
