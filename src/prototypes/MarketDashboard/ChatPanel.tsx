import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Badge, Button, Card, TextField } from 'ds-playground';
import type { ChatMessage, Loadable } from './data';
import { WidgetBody } from './widgets';
import styles from './MarketDashboard.module.css';

type ChatPanelProps = {
  /** Example conversation (built from the numbers on screen) plus suggested questions. */
  state: Loadable<{ messages: ChatMessage[]; suggestions: string[] }>;
  /** Canned reply for a typed question. Mock only: no AI calls. */
  answer: (question: string) => string;
  onRetry: () => void;
};

/** Suggestions show while the conversation is short. */
const SHORT_CONVERSATION = 6;

export function ChatPanel({ state, answer, onRetry }: ChatPanelProps) {
  const [typed, setTyped] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const scroller = useRef<HTMLDivElement>(null);
  const ready = state.status === 'ready';
  const messages = ready ? [...state.value.messages, ...typed] : [];

  // Newest message stays in view.
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [messages.length]);

  function ask(question: string) {
    const text = question.trim();
    if (!text || !ready) return;
    const n = typed.length;
    setTyped([
      ...typed,
      { id: `u${n}`, role: 'user', text },
      { id: `a${n}`, role: 'assistant', text: answer(text) },
    ]);
    setDraft('');
  }

  function send(event: FormEvent) {
    event.preventDefault();
    ask(draft);
  }

  return (
    <Card
      fullWidth
      elevation="raised"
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
          <Button type="submit" disabled={!ready || draft.trim() === ''}>
            Send
          </Button>
        </form>
      }
    >
      <WidgetBody state={state} onRetry={onRetry} empty="No conversation yet.">
        {({ suggestions }) => (
          <div className={styles.chatBody}>
            {/* Scrolls; the list is pushed to the bottom so messages stack up from the input. */}
            <div ref={scroller} className={styles.chatScroll}>
              <ol className={styles.messages} role="log" aria-label="Conversation">
                {messages.map((message) =>
                  message.role === 'user' ? (
                    <li key={message.id} className={styles.messageUser}>
                      <span className={styles.visuallyHidden}>You: </span>
                      {message.text}
                    </li>
                  ) : (
                    <li key={message.id} className={styles.messageAssistant}>
                      <span className={styles.visuallyHidden}>Assistant: </span>
                      {message.text}
                    </li>
                  ),
                )}
              </ol>
            </div>
            {messages.length <= SHORT_CONVERSATION && (
              <div className={styles.suggestions} aria-label="Suggested questions" role="group">
                {suggestions.map((s) => (
                  <Button key={s} variant="secondary" size="sm" onClick={() => ask(s)}>
                    {s}
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}
      </WidgetBody>
    </Card>
  );
}
