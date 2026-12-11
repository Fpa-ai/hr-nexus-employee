'use client';

import { useState } from 'react';
import type { KnowledgeFeedbackRating } from '@pulsefeedback/shared';
import { employeeFetch } from '@/lib/api';

function feedbackErrorMessage(e: unknown): string {
  if (!(e instanceof Error)) return 'Could not send feedback';
  try {
    const body = JSON.parse(e.message) as { message?: string | string[] };
    if (Array.isArray(body.message)) return body.message.join('; ');
    if (typeof body.message === 'string') return body.message;
  } catch {
    // not JSON — fall through
  }
  return e.message || 'Could not send feedback';
}

/**
 * Feedback on one specific AI message in the employee 1:1 discussion.
 * answerRef is a client-generated, opaque id (conversationId + message
 * index) — the backend never trusts it for authorization, only for
 * duplicate-submission collapsing and display correlation, so a stable
 * per-message string is all that's required here. The employee_discussion
 * surface has no document retrieval (see backend knowledge-base.service.ts),
 * so there is never a citation to attach — this is feedback on the
 * conversational turn itself, not on a cited source.
 */
export function MessageFeedback({ answerRef }: { answerRef: string }) {
  const [sent, setSent] = useState<KnowledgeFeedbackRating | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(rating: KnowledgeFeedbackRating) {
    if (busy || sent) return;
    setBusy(true);
    setError(null);
    try {
      await employeeFetch('/api/knowledge/feedback', {
        method: 'POST',
        body: JSON.stringify({ rating, surface: 'employee_discussion', answerRef }),
      });
      setSent(rating);
    } catch (e) {
      setError(feedbackErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return <p className="mt-1 text-[11px] text-ink-muted">Thanks for the feedback.</p>;
  }

  return (
    <div className="mt-1 flex items-center gap-2">
      <button
        type="button"
        aria-label="This response was helpful"
        disabled={busy}
        onClick={() => void send('helpful')}
        className="rounded-md px-1.5 py-0.5 text-xs text-ink-muted hover:bg-info-soft hover:text-ink disabled:opacity-50"
      >
        👍
      </button>
      <button
        type="button"
        aria-label="This response was not helpful"
        disabled={busy}
        onClick={() => void send('not_helpful')}
        className="rounded-md px-1.5 py-0.5 text-xs text-ink-muted hover:bg-info-soft hover:text-ink disabled:opacity-50"
      >
        👎
      </button>
      {error ? <span className="text-[11px] text-red-700">{error}</span> : null}
    </div>
  );
}
