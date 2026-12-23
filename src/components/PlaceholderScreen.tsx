import type { ReactNode } from 'react';
import { Header } from './Header';

interface PlaceholderScreenProps {
  title: string;
  body: string;
  backTo: string;
  crumb?: string;
  children?: ReactNode;
}

/** Temporary shell for screens built in later phases. */
export function PlaceholderScreen({ title, body, backTo, crumb, children }: PlaceholderScreenProps) {
  return (
    <>
      <Header backTo={backTo} />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-column flex-1 px-4 pb-10 pt-4 focus:outline-none"
      >
        {crumb && <p className="text-sm font-medium text-neutralink">{crumb}</p>}
        <h1 className="mt-1 text-3xl font-extrabold leading-tight">{title}</h1>
        <p className="mt-4 text-base leading-relaxed text-neutralink">{body}</p>
        {children}
      </main>
    </>
  );
}
