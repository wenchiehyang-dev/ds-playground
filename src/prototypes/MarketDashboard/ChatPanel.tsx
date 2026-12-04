import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Badge, Button, SidePanel, TextField } from 'ds-playground';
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
  const end = useRef<HTMLDivElement>(null);
  const ready = state.status === 'ready';
  const messages = ready ? [...state.value.messages, ...typed] : [];

  // Newest message stays in view (the panel body is the scroll area).
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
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

  const suggestions = ready ? state.value.suggestions : [];

  return (
    <SidePanel
      title="Market assistant"
      actions={<Badge>Demo</Badge>}
      footer={
        <div className={styles.chatFooter}>
          {ready && messages.length <= SHORT_CONVERSATION && (
            <div className={styles.suggestions} aria-label="Suggested questions" role="group">
              {suggestions.map((s) => (
                <Button key={s} variant="secondary" size="sm" onClick={() => ask(s)}>
                  {s}
                </Button>
              ))}
            </div>
          )}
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
        </div>
      }
    >
      <WidgetBody state={state} onRetry={onRetry} empty="No conversation yet.">
        {() => (
          <>
            {/* Pushed to the bottom while short, so messages stack up from the input. */}
            <div className={styles.chatLog} role="log" aria-label="Conversation">
              <ol className={styles.messages}>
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
            <div ref={end} />
          </>
        )}
      </WidgetBody>
    </SidePanel>
  );
}
