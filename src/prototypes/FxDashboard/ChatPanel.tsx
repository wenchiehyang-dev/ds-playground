import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Badge, Button, SidePanel, Skeleton, StateMessage, TextField } from 'ds-playground';
import type { ChatData, ChatMessage, Loadable } from './data';
import styles from './FxDashboard.module.css';

// AI chat panel: a UI mock. No AI calls; answers are canned and built in data.ts from the on-screen numbers.
// One SidePanel for every state, so collapsing it or changing its width survives the data loading.

export function ChatPanel({ state, onRetry }: { state: Loadable<ChatData>; onRetry: () => void }) {
  const data = state.status === 'ready' ? state.data : null;
  const [typed, setTyped] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const end = useRef<HTMLDivElement>(null);
  const messages = data ? [...data.messages, ...typed] : [];

  // Newest message stays in view (the panel body is the scroll area).
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [messages.length]);

  function send(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !data) return;
    const n = typed.length;
    setTyped([
      ...typed,
      { id: `u${n}`, role: 'user', text },
      { id: `a${n}`, role: 'assistant', text: data.reply(text) },
    ]);
    setDraft('');
  }

  return (
    <SidePanel
      title="Assistant"
      actions={<Badge variant="neutral">Mock</Badge>}
      footer={
        data && (
          <form className={styles.composer} onSubmit={send}>
            <TextField
              label="Ask about the rates"
              hideLabel
              placeholder="Ask about a currency"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <Button type="submit">Send</Button>
          </form>
        )
      }
    >
      {data ? (
        <>
          {/* Pushed to the bottom while short, so messages stack up from the input. */}
          <ol className={styles.messages} aria-label="Conversation" aria-live="polite">
            {messages.map((m) => (
              <Message key={m.id} message={m} />
            ))}
          </ol>
          <div ref={end} />
        </>
      ) : state.status === 'loading' ? (
        <Skeleton lines={6} label="Loading assistant" />
      ) : state.status === 'error' ? (
        <StateMessage
          tone="error"
          title="The assistant needs today's rates"
          description={state.message}
          action={<Button variant="secondary" size="sm" onClick={onRetry}>Retry</Button>}
        />
      ) : (
        <StateMessage tone="empty" title="Nothing to talk about yet" description="Questions open once rates are in." />
      )}
    </SidePanel>
  );
}

/** Local to this prototype: one chat bubble. User on --color-surface-accent, assistant on --color-surface-subtle. */
function Message({ message }: { message: ChatMessage }) {
  const user = message.role === 'user';
  return (
    <li className={[styles.message, user ? styles.fromUser : styles.fromAssistant].join(' ')}>
      <span className={styles.visuallyHidden}>{user ? 'You: ' : 'Assistant: '}</span>
      {message.text}
    </li>
  );
}
