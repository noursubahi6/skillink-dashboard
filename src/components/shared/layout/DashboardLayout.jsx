import { useThemeStore } from '../../../store/theme.store';

export function DashboardLayout({ title, sidebarItems = [], children }) {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <div className="min-h-dvh flex bg-bg-neutral text-text-primary">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-surface-elevated border-l border-border-subtle p-4 hidden lg:flex flex-col justify-between">
        <div>
          <div className="font-bold text-lg text-primary-blue mb-6">SkillLink</div>
          <nav className="space-y-1">
            {sidebarItems.map((item) => (
              <a
                key={item.path}
                href={item.path}
                className="block px-3 py-2 rounded-lg text-text-secondary hover:bg-surface hover:text-text-primary transition"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-surface-elevated border-b border-border-subtle px-4 lg:px-8 flex items-center justify-between">
          <h1 className="font-bold text-base lg:text-lg text-text-primary">{title}</h1>
          <button
            type="button"
            onClick={toggleTheme}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-surface border border-border-subtle text-text-primary hover:border-border-strong transition"
          >
            {theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
          </button>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <div className="skillink-container !px-0">{children}</div>
        </main>
      </div>
    </div>
  );
}