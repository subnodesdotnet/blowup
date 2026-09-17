export default function Footer({ onNav }) {
  return (
    <footer className="border-t border-[var(--c-border)] py-4 px-6 mt-auto">
      <div className="max-w-6xl mx-auto flex items-center justify-between text-xs text-[var(--c-text-muted)]">
        <span>© 2026 New Media Studio</span>
        <div className="flex gap-4">
          {[
            { id: 'imprint', label: 'Imprint' },
            { id: 'terms', label: 'Terms of Use' },
            { id: 'privacy', label: 'Privacy' },
          ].map(({ id, label }) => (
            <button
              key={id}
              onClick={() => onNav(id)}
              className="hover:text-[var(--c-text)] transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
}
