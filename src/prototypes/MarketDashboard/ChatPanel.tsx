import { useState, type FormEvent } from 'react';
import { Badge, Button, Card, TextField } from 'ds-playground';
import type { ChatMessage, Loadable } from './data';
import { WidgetBody } from './widgets';
import styles from './MarketDashboard.module.css';

type ChatPanelProps = {
  /** Example conversation, built from the numbers on screen. */
  state: Loadable<ChatMessage[]>;
  /** Canned reply for a typed question. Mock only: no AI calls. */
  answer: (question: string) => string;
  onRetry: () => void;
};

export function ChatPanel({ state, answer, onRetry }: ChatPanelProps) {
  const [typed, setTyped] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const ready = state.status === 'ready';

  function send(event: FormEvent) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || !ready) return;
    const n = typed.length;
    setTyped([
      ...typed,
      { id: `u${n}`, role: 'user', text: question },
      { id: `a${n}`, role: 'assistant', text: answer(question) },
    ]);
    setDraft('');
  }

  return (
    <Card
      fullWidth
      density="compact"
      title={
        <span className={styles.chatTitle}>
          Market assistant <Badge>Demo</Badge>
        </span>
      }
      footer={
        <form className={styles.chatForm} onSubmit={send}>
          <TextField
            label="Ask about the rates"
            placeholder="e.g. How is CHF doing?"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={!ready}
          />
          <Button type="submit" disabled={!ready || draft.trim() === ''}>Send</Button>
        </form>
      }
    >
      <WidgetBody state={state} onRetry={onRetry} empty="No conversation yet.">
        {(messages) => (
          <ol className={styles.messages} role="log" aria-label="Conversation">
            {[...messages, ...typed].map((message) => (
              <li
                key={message.id}
                className={[styles.message, message.role === 'user' ? styles.messageUser : styles.messageAssistant].join(' ')}
              >
                <span className={styles.messageRole}>{message.role === 'user' ? 'You' : 'Assistant'}</span>
                {message.text}
              </li>
            ))}
          </ol>
        )}
      </WidgetBody>
    </Card>
  );
}
