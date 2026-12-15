import type { ReactNode } from "react";

/** Keep the title and its actions on one line while the content scrolls. */
export function Screen({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  return <section className="screen" aria-label={title}>
    <header className="screen-header">
      <h1>{title}</h1>
      {actions}
    </header>
    <div className="screen-scroll">{children}</div>
  </section>;
}
