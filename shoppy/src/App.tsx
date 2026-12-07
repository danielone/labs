import { Chat } from './Chat';
import { Panel } from './Panel';
import { Sidebar } from './Sidebar';
import { useShoppy } from './useShoppy';

export default function App() {
  const s = useShoppy();
  return (
    <div className="flex h-dvh min-w-[1180px] overflow-hidden bg-white">
      <Sidebar standingCount={s.sidebarCount} />
      <Chat s={s} />
      <Panel s={s} />
    </div>
  );
}
