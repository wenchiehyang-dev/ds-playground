import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowUp, Ellipsis, Plus, Sparkles } from 'lucide-react';
import { Badge, Button, SidePanel, Skeleton, Sparkline, Stat, StateMessage, Textarea } from 'ds-playground';
import type { Loadable, Quote } from '../FxDashboard/data';
import type { ChatTurn, ChatV3 } from './data';
import styles from './FxDashboardV3.module.css';

// Assistant panel: a UI mock, no AI calls. The three turns of the design are canned and filled with today's numbers
// (data.ts); typed questions get the FX dashboard's canned reply. One SidePanel for every state, so collapsing it
// or changing its width survives the data loading.

type Typed = { id: string; question: string; answer: string };

export function AssistantPanel({ state, onRetry, onShowPair }: { state: Loadable<ChatV3>; onRetry: () => void; onShowPair: (quote: Quote) => void }) {
  const data = state.status === 'ready' ? state.data : null;
  const [typed, setTyped] = useState<Typed[]>([]);
  const [draft, setDraft] = useState('');
  const end = useRef<HTMLDivElement>(null);

  // Newest message stays in view (the panel body is the scroll area).
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [typed.length, data]);

  function ask(question: string) {
    const text = question.trim();
    if (!text || !data) return;
    setTyped((list) => [...list, { id: `q${list.length}`, question: text, answer: data.reply(text) }]);
    setDraft('');
  }

  function send(event: FormEvent) {
    event.preventDefault();
    ask(draft);
  }

  // Enter sends, Shift+Enter starts a new line.
  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      ask(draft);
    }
  }

  return (
    <SidePanel
      title="Assistant"
      icon={Sparkles}
      actions={<Badge variant="neutral">Beta</Badge>}
      tools={<Button variant="ghost" size="sm" icon={Ellipsis} iconOnly aria-label="More assistant options" />}
      footer={
        <form className={styles.composer} onSubmit={send}>
          <Textarea
            label="Ask the assistant"
            hideLabel
            rows={2}
            placeholder="Ask about a rate, pair or move…"
            value={draft}
            disabled={!data}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            footer={
              <>
                <Button variant="ghost" size="sm" icon={Plus} iconOnly aria-label="Attach" disabled={!data} />
                <Button type="submit" size="sm" icon={ArrowUp} iconOnly aria-label="Send" disabled={!data || !draft.trim()} />
              </>
            }
          />
          <p className={styles.disclaimer}>AI answers can be wrong. This is not investment advice.</p>
        </form>
      }
    >
      {data ? (
        <>
          {/* Pushed to the bottom while short, so the conversation stacks up from the composer. */}
          <ol className={styles.thread} aria-label="Conversation" aria-live="polite">
            {data.turns.map((turn) => (
              <Turn key={turn.id} turn={turn} />
            ))}
            {typed.length === 0 && (
              <li className={styles.followUps}>
                <span className={styles.visuallyHidden}>Suggested follow-ups:</span>
                {data.followUps.map((f) => (
                  <Button key={f.label} variant="tonal" onClick={() => ('show' in f ? onShowPair(f.show) : ask(f.ask))}>
                    {f.label}
                  </Button>
                ))}
              </li>
            )}
            {typed.map((t) => (
              <Turn key={t.id} turn={{ id: t.id, question: t.question, answer: t.answer, source: 'Source: ECB reference rates (mock answer)' }} />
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

/** One question and its answer: user bubble on the right, answer card on the left with its source. */
function Turn({ turn }: { turn: ChatTurn }) {
  return (
    <>
      <li className={styles.question}>
        <span className={styles.visuallyHidden}>You: </span>
        {turn.question}
      </li>
      <li className={styles.answer}>
        <span className={styles.visuallyHidden}>Assistant: </span>
        <p className={styles.answerText}>{turn.answer}</p>
        {turn.card && (
          <div className={styles.dataCard}>
            <Stat
              label={turn.card.label}
              value={turn.card.rate}
              change={turn.card.change}
              layout="inline"
              chart={<Sparkline points={turn.card.points} label={`${turn.card.label} trend`} height={44} tone="change" area endDot />}
            />
            <p className={styles.dataCardNote}>{turn.card.footnote}</p>
          </div>
        )}
        <p className={styles.source}>{turn.source}</p>
      </li>
    </>
  );
}
