import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Criteria,
  DEFAULT_CRITERIA,
  FIRST_REPLY,
  FOLLOW_UP,
  FOLLOW_UP_CHIPS,
  INITIAL_SUGGESTIONS,
  LONG_PROMPT,
  PRODUCTS,
  SUGGESTION_POOL,
  filterProducts,
  promptFromChips,
} from './data';

export type Msg = {
  id: number;
  role: 'user' | 'assistant';
  kind: 'text' | 'carousel';
  text?: string;
  status?: 'typing' | 'stream' | 'done';
  chips?: string[];
  /** carousel only: null while loading */
  ids?: string[] | null;
};
export type Tab = 'criteria' | 'favs' | 'list';
export type Phase = 'start' | 'loading' | 'ready';

export function useShoppy() {
  const [phase, setPhase] = useState<Phase>('start');
  const [leaving, setLeaving] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [text, setTextState] = useState('');
  const [busy, setBusy] = useState(false);
  const [criteria, setCriteria] = useState<Criteria>(DEFAULT_CRITERIA);
  const [stage, setStage] = useState(0);
  const [shownIds, setShownIds] = useState<string[]>([]);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [applyLoading, setApplyLoading] = useState(false);
  const [added, setAdded] = useState<string[]>([]);
  const [favs, setFavs] = useState<string[]>([]);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('criteria');
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [poolLeft, setPoolLeft] = useState(true);
  const [sidebarCount, setSidebarCount] = useState(0);

  const timers = useRef<number[]>([]);
  const idRef = useRef(0);
  const primed = useRef(false);
  const typed = useRef(false);
  const typeTimer = useRef<number | null>(null);
  const fullText = useRef('');
  const streamCbs = useRef<Record<number, () => void>>({});
  const poolIdx = useRef(0);

  const after = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const stopTyping = () => {
    if (typeTimer.current) {
      clearInterval(typeTimer.current);
      typeTimer.current = null;
    }
  };
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      stopTyping();
    },
    [],
  );

  const nextId = () => ++idRef.current;
  const patch = useCallback((id: number, p: Partial<Msg>) => {
    setMsgs((m) => m.map((x) => (x.id === id ? { ...x, ...p } : x)));
  }, []);
  const pushUser = (t: string) => {
    const id = nextId();
    setMsgs((m) => [...m, { id, role: 'user', kind: 'text', text: t }]);
  };
  const say = (t: string, opts: { chips?: string[]; onDone?: () => void; delay?: number } = {}) => {
    const id = nextId();
    setMsgs((m) => [...m, { id, role: 'assistant', kind: 'text', text: t, status: 'typing', chips: opts.chips }]);
    if (opts.onDone) streamCbs.current[id] = opts.onDone;
    after(opts.delay ?? 800, () => patch(id, { status: 'stream' }));
    return id;
  };
  const finishStream = useCallback(
    (id: number) => {
      patch(id, { status: 'done' });
      const cb = streamCbs.current[id];
      if (cb) {
        delete streamCbs.current[id];
        cb();
      }
    },
    [patch],
  );
  const showResults = (ids: string[], onReady?: () => void) => {
    const id = nextId();
    setMsgs((m) => [...m, { id, role: 'assistant', kind: 'carousel', ids: null }]);
    setResultsLoading(true);
    after(1500, () => {
      patch(id, { ids });
      setShownIds(ids);
      setResultsLoading(false);
      onReady?.();
    });
  };

  /* ---------- composer ---------- */
  const typeInto = (full: string) => {
    stopTyping();
    fullText.current = full;
    let i = 0;
    typeTimer.current = window.setInterval(() => {
      i = Math.min(full.length, i + 7);
      setTextState(full.slice(0, i));
      if (i >= full.length) stopTyping();
    }, 18);
  };
  const focusComposer = () => {
    if (busy || primed.current || typed.current) return;
    primed.current = true;
    typeInto(LONG_PROMPT);
  };
  const setText = (v: string) => {
    typed.current = true;
    primed.current = true;
    stopTyping();
    setTextState(v);
  };
  const toggleChip = (c: string) => {
    const next = selected.includes(c) ? selected.filter((x) => x !== c) : [...selected, c];
    setSelected(next);
    if (!primed.current && !typed.current) setTextState(promptFromChips(next));
  };

  /* ---------- flows ---------- */
  const runFirst = (t: string) => {
    setBusy(true);
    setLeaving(true);
    after(300, () => {
      setLeaving(false);
      setPhase('loading');
      setStage(0);
      pushUser(t);
      [1, 2, 3, 4, 5].forEach((s, i) => after(1000 + i * 500, () => setStage(s)));
      after(650, () => {
        say(FIRST_REPLY, {
          delay: 900,
          onDone: () =>
            after(250, () =>
              showResults(
                PRODUCTS.map((p) => p.id),
                () => {
                  setPhase('ready');
                  setSidebarCount(24);
                  after(800, () => say(FOLLOW_UP, { chips: FOLLOW_UP_CHIPS, delay: 900, onDone: () => setBusy(false) }));
                },
              ),
            ),
        });
      });
    });
  };

  const followUp = (t: string) => {
    setBusy(true);
    const lower = t.toLowerCase();
    let c = criteria;
    let ids: string[] | null = null;
    let reply: string;
    const under = lower.match(/under \$?(\d{3,4})/);
    if (under) {
      const v = Math.min(1200, parseInt(under[1], 10));
      c = { ...c, maxPrice: v };
      ids = filterProducts(c).map((p) => p.id);
      reply = ids.length
        ? `Done — I’ve lowered your max price to $${v}. ${ids.length} ${ids.length === 1 ? 'desk still matches' : 'desks still match'}.`
        : `Nothing in your criteria is under $${v}. Try raising the max price a bit.`;
    } else if (lower.includes('electric')) {
      if (!c.extra.includes('Electric height-adjustable')) c = { ...c, extra: [...c.extra, 'Electric height-adjustable'] };
      reply =
        'Added “Electric height-adjustable” to your criteria. All of these desks are electric sit-stand models, so your results stay the same.';
    } else if (lower.includes('manhattan')) {
      if (!c.extra.includes('Pickup in Manhattan')) c = { ...c, extra: [...c.extra, 'Pickup in Manhattan'] };
      ids = filterProducts(c).map((p) => p.id);
      reply = ids.length
        ? `Added “Pickup in Manhattan” to your criteria. ${ids.length === 1 ? 'Only 1 desk offers' : `${ids.length} desks offer`} pickup there.`
        : 'No desks offer Manhattan pickup with your current criteria.';
    } else {
      reply = 'Got it — I’ve noted that. Tell me if you’d like me to add it as a criterion or just refine the results.';
    }
    setCriteria(c);
    say(reply, {
      onDone: () => {
        if (ids) showResults(ids, () => setBusy(false));
        else setBusy(false);
      },
    });
  };

  const send = (raw?: string) => {
    if (busy) return;
    let t = raw ?? text;
    if (typeTimer.current) {
      stopTyping();
      t = fullText.current;
    }
    t = t.trim();
    if (!t) return;
    setTextState('');
    typed.current = true;
    primed.current = true;
    if (phase === 'start') runFirst(t);
    else {
      pushUser(t);
      followUp(t);
    }
  };

  const apply = (c: Criteria = criteria) => {
    if (busy || applyLoading) return;
    setApplyLoading(true);
    setBusy(true);
    const ids = filterProducts(c).map((p) => p.id);
    say(
      ids.length
        ? `I’ve updated your results with the new criteria — ${ids.length} ${ids.length === 1 ? 'desk matches' : 'desks match'}.`
        : 'Nothing matches those criteria yet. Try widening the price range or width.',
      {
        delay: 500,
        onDone: () =>
          showResults(ids, () => {
            setApplyLoading(false);
            setBusy(false);
          }),
      },
    );
  };
  const reset = () => {
    if (busy || applyLoading) return;
    setCriteria(DEFAULT_CRITERIA);
    setSuggestions(INITIAL_SUGGESTIONS);
    apply(DEFAULT_CRITERIA);
  };

  /* ---------- list / favs ---------- */
  const toggleAdd = (id: string) => {
    if (added.includes(id)) {
      setAdded(added.filter((x) => x !== id));
      return;
    }
    setAdded([id, ...added]);
    setTab('list'); // always bring the list into focus when something is added
    setLastAdded(id);
    after(2000, () => setLastAdded((cur) => (cur === id ? null : cur)));
  };
  const removeFromList = (id: string) => setAdded((a) => a.filter((x) => x !== id));
  const toggleFav = (id: string) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [id, ...f]));

  /* ---------- criteria ---------- */
  const patchCriteria = (p: Partial<Criteria>) => setCriteria((c) => ({ ...c, ...p }));
  const addMaterial = (label: string) =>
    setCriteria((c) => (!label || c.materials.includes(label) ? c : { ...c, materials: [...c.materials, label] }));
  const removeMaterial = (label: string) =>
    setCriteria((c) => ({ ...c, materials: c.materials.filter((m) => m !== label) }));
  const addSuggestion = (label: string) => {
    setCriteria((c) => (c.extra.includes(label) ? c : { ...c, extra: [...c.extra, label] }));
    setSuggestions((s) => s.filter((x) => x !== label));
  };
  const removeExtra = (label: string) => setCriteria((c) => ({ ...c, extra: c.extra.filter((x) => x !== label) }));
  const suggestMore = () => {
    if (suggestLoading || !poolLeft) return;
    setSuggestLoading(true);
    after(1300, () => {
      const next = SUGGESTION_POOL.slice(poolIdx.current, poolIdx.current + 3);
      poolIdx.current += 3;
      setSuggestions((s) => [...s, ...next.filter((n) => !s.includes(n))]);
      setPoolLeft(poolIdx.current < SUGGESTION_POOL.length);
      setSuggestLoading(false);
    });
  };

  const criteriaCount =
    phase === 'start'
      ? 0
      : (stage >= 1 ? 1 : 0) +
        (stage >= 2 ? 1 : 0) +
        (stage >= 3 ? criteria.materials.length : 0) +
        (stage >= 4 ? Number(criteria.pickup) + Number(criteria.ship) : 0) +
        criteria.extra.length;

  return {
    phase, leaving, msgs, selected, text, busy, criteria, stage, shownIds, resultsLoading, applyLoading,
    added, favs, lastAdded, tab, suggestions, suggestLoading, poolLeft, sidebarCount, criteriaCount,
    setTab, setText, focusComposer, toggleChip, send, apply, reset, finishStream,
    toggleAdd, removeFromList, toggleFav, patchCriteria, addMaterial, removeMaterial,
    addSuggestion, removeExtra, suggestMore,
  };
}
export type Shoppy = ReturnType<typeof useShoppy>;
