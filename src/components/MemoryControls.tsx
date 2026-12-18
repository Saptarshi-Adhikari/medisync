'use client';

import React, { useState } from 'react';
import { buildDashboardAuthHeaders } from '@/lib/authHeaders';

/**
 * Visible "What do you remember?" and "Forget me" controls backed by /api/memory (Geniffy).
 */
export function MemoryControls() {
  const [contextData, setContextData] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLoadMemory() {
    setLoading(true);
    setStatus(null);
    try {
      const headers = await buildDashboardAuthHeaders();
      const res = await fetch('/api/memory', { headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setContextData(
        typeof data.context === 'string'
          ? data.context
          : JSON.stringify(data.context, null, 2)
      );
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Could not load memory.');
    } finally {
      setLoading(false);
    }
  }

  async function handleForget() {
    if (!window.confirm('Erase all Geniffy memories stored for your account?')) return;
    setLoading(true);
    setStatus(null);
    try {
      const headers = await buildDashboardAuthHeaders();
      const res = await fetch('/api/memory', { method: 'DELETE', headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setContextData(null);
      setStatus('Your memory space has been erased.');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Could not erase memory.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#dbe3dd] bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#17383a]">Longitudinal Memory (Geniffy)</h3>
          <p className="text-xs text-slate-600">
            Stored in your isolated server-side space. You can inspect or erase it anytime.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={handleLoadMemory}
            className="rounded-lg border border-[#366f68] px-3 py-1.5 text-xs font-semibold text-[#17383a] hover:bg-[#edf2ed] disabled:opacity-50"
          >
            What do you remember?
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleForget}
            className="rounded-lg bg-[#b84234] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#993529] disabled:opacity-50"
          >
            Forget me
          </button>
        </div>
      </div>

      {status && <p className="mt-2 text-xs font-medium text-[#17383a]">{status}</p>}

      {contextData !== null && (
        <pre className="mt-3 max-h-48 overflow-auto rounded-lg bg-[#f5f7f4] p-3 text-xs text-slate-700 whitespace-pre-wrap">
          {contextData || 'Nothing is remembered yet.'}
        </pre>
      )}
    </div>
  );
}
