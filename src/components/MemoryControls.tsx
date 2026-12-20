'use client';

import React, { useState } from 'react';
import { buildDashboardAuthHeaders } from '@/lib/authHeaders';
import { useAuth } from '@/context/AuthContext';

/**
 * Interactive 4-step Geniffy demo controls (Save → Return → Retrieve → Continue)
 * plus "Forget me", mounted on /vault.
 */
export function MemoryControls() {
  const { user } = useAuth();
  const [note, setNote] = useState('I am allergic to penicillin and take Metformin 500mg daily.');
  const [followUp, setFollowUp] = useState('Which antibiotics should I avoid?');
  const [contextData, setContextData] = useState<string | null>(null);
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!note.trim()) return;
    setLoading(true);
    setStatus(null);
    try {
      const headers = await buildDashboardAuthHeaders(user);
      const res = await fetch('/api/memory', {
        method: 'POST',
        headers,
        body: JSON.stringify({ text: note.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setStatus(data.success ? 'Saved to Geniffy memory.' : 'Save attempted — check GENIFFY_API_KEY.');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Could not save memory.');
    } finally {
      setLoading(false);
    }
  }

  function handleReturn() {
    setContextData(null);
    setAiReply(null);
    setStatus('Returned as a fresh session (local UI cleared; Geniffy memory stays on server).');
  }

  async function handleRetrieve() {
    setLoading(true);
    setStatus(null);
    try {
      const headers = await buildDashboardAuthHeaders(user);
      const res = await fetch('/api/memory', { headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setContextData(
        typeof data.context === 'string'
          ? data.context
          : JSON.stringify(data.context, null, 2)
      );
      setStatus('Retrieved from Geniffy memory.');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Could not retrieve memory.');
    } finally {
      setLoading(false);
    }
  }

  async function handleContinue() {
    if (!followUp.trim()) return;
    setLoading(true);
    setStatus(null);
    try {
      const headers = await buildDashboardAuthHeaders(user);
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          messages: [{ role: 'user', text: followUp.trim() }],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setAiReply(data.reply || '');
      setStatus(
        data.memoryUsed
          ? 'Continued with recalled Geniffy memory.'
          : 'Responded (no prior memory found yet — save and wait a few seconds).'
      );
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Could not continue conversation.');
    } finally {
      setLoading(false);
    }
  }

  async function handleForget() {
    if (!window.confirm('Erase all Geniffy memories stored for your account?')) return;
    setLoading(true);
    setStatus(null);
    try {
      const headers = await buildDashboardAuthHeaders(user);
      const res = await fetch('/api/memory', { method: 'DELETE', headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setContextData(null);
      setAiReply(null);
      setStatus('Your memory space has been erased.');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Could not erase memory.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#dbe3dd] bg-white p-4 shadow-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#17383a]">
            Longitudinal Memory Demo (Geniffy)
          </h3>
          <p className="text-xs text-slate-600">
            Save → Return → Retrieve → Continue, in your isolated server-side space.
          </p>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={handleForget}
          className="rounded-lg bg-[#b84234] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#993529] disabled:opacity-50"
        >
          Forget me
        </button>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Allergy, medicine, or note to save..."
          className="rounded-lg border border-[#dbe3dd] px-3 py-1.5 text-xs text-slate-800"
        />
        <input
          type="text"
          value={followUp}
          onChange={(e) => setFollowUp(e.target.value)}
          placeholder="Follow-up question to continue..."
          className="rounded-lg border border-[#dbe3dd] px-3 py-1.5 text-xs text-slate-800"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={loading}
          onClick={handleSave}
          className="rounded-lg bg-[#17383a] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#244e51] disabled:opacity-50"
        >
          1. Save
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={handleReturn}
          className="rounded-lg border border-[#366f68] px-3 py-1.5 text-xs font-semibold text-[#17383a] hover:bg-[#edf2ed] disabled:opacity-50"
        >
          2. Return
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={handleRetrieve}
          className="rounded-lg border border-[#366f68] px-3 py-1.5 text-xs font-semibold text-[#17383a] hover:bg-[#edf2ed] disabled:opacity-50"
        >
          3. Retrieve
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={handleContinue}
          className="rounded-lg bg-[#366f68] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2a5852] disabled:opacity-50"
        >
          4. Continue
        </button>
      </div>

      {status && <p className="text-xs font-medium text-[#17383a]">{status}</p>}

      {contextData !== null && (
        <div>
          <p className="text-[11px] font-semibold text-slate-500">Retrieved Memory</p>
          <pre className="mt-1 max-h-40 overflow-auto rounded-lg bg-[#f5f7f4] p-3 text-xs text-slate-700 whitespace-pre-wrap">
            {contextData || 'Nothing is remembered yet.'}
          </pre>
        </div>
      )}

      {aiReply !== null && (
        <div>
          <p className="text-[11px] font-semibold text-slate-500">Continued Response</p>
          <div className="mt-1 max-h-48 overflow-auto rounded-lg bg-[#edf2ed] p-3 text-xs text-slate-800 whitespace-pre-wrap">
            {aiReply}
          </div>
        </div>
      )}
    </div>
  );
}
