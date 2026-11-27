import type { ReactNode } from 'react';

export function SettingsSection({ index, title, aside, children }: { index: string; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="section">
      <header className="section__head">
        <h2 className="section__title">
          <span className="section__index">{index}</span>
          {title}
        </h2>
        {aside && <span className="section__aside">{aside}</span>}
      </header>
      {children}
    </section>
  );
}
