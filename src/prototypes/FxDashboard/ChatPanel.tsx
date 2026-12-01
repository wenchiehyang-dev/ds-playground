import { useState, type FormEvent } from 'react';
import { Badge, Button, Card, Skeleton, StateMessage, TextField } from 'ds-playground';
import type { ChatData, ChatMessage, Loadable } from './data';
import styles from './FxDashboard.module.css';

// AI chat panel: a UI mock. No AI calls; answers are canned and built in data.ts from the on-screen numbers.

export function ChatPanel({ state, onRetry }: { state: Loadable<ChatData>; onRetry: () => void }) {
  return (
    <Card title="Assistant" actions={<Badge variant="neutral">Mock</Badge>} elevation="raised" density="compact" fullWidth>
      {state.status === 'ready' ? (
        <Conversation data={state.data} />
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
    </Card>
  );
}

function Conversation({ data }: { data: ChatData }) {
  const [messages, setMessages] = useState<ChatMessage[]>(data.messages);
  const [draft, setDraft] = useState('');

  function send(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const n = messages.length;
    setMessages([
      ...messages,
      { id: `u${n}`, role: 'user', text },
      { id: `a${n}`, role: 'assistant', text: data.reply(text) },
    ]);
    setDraft('');
  }

  return (
    <div className={styles.chat}>
      <ol className={styles.messages} aria-label="Conversation" aria-live="polite">
        {messages.map((m) => (
          <Message key={m.id} message={m} />
        ))}
      </ol>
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
    </div>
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
