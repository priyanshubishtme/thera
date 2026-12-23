import { Link } from 'react-router-dom';
import { buttonClasses } from '../components/Button';
import { Header } from '../components/Header';
import { copy } from '../content/copy.en';

export function NotFoundScreen() {
  return (
    <>
      <Header />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-column flex-1 flex-col justify-center px-4 pb-10 pt-8 focus:outline-none"
      >
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-accent">
          {copy.screens.notFound.eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight">
          {copy.screens.notFound.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-neutralink">
          {copy.screens.notFound.body}
        </p>
        <Link to="/" className={buttonClasses('primary', 'mt-6 self-start')}>
          {copy.screens.notFound.goHome}
        </Link>
      </main>
    </>
  );
}
