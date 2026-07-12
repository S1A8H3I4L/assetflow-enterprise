import Sidebar from './Sidebar';

export default function Layout({ title, subtitle, actions, children }) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-bone">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <header className="sticky top-0 z-10 bg-bone/95 backdrop-blur border-b-3 border-ink px-8 py-6 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="section-title">{title}</h1>
            {subtitle && <p className="text-ink/60 text-sm mt-1 max-w-2xl">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-3 flex-wrap">{actions}</div>}
        </header>
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
