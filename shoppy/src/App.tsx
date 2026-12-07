import { useState } from 'react';
import { Chat } from './Chat';
import { Panel } from './Panel';
import { Sidebar } from './Sidebar';
import { useShoppy } from './useShoppy';

function Shoppy({ onReset }: { onReset: () => void }) {
  const s = useShoppy();
  return (
    <div className="flex h-dvh min-w-[1180px] overflow-hidden bg-white">
      <Sidebar standingCount={s.sidebarCount} onReset={onReset} />
      <Chat s={s} />
      <Panel s={s} />
    </div>
  );
}

export default function App() {
  // Clicking the logo remounts the app, resetting the prototype to its start state.
  const [runId, setRunId] = useState(0);
  return <Shoppy key={runId} onReset={() => setRunId((n) => n + 1)} />;
}
