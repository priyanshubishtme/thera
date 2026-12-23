import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { copy } from '../content/copy.en';
import { PATHS } from '../content/paths';

export function HomeScreen() {
  return (
    <>
      <Header />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl flex-1 px-4 pb-10 pt-8 focus:outline-none"
      >
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-accent">
          {copy.home.choosePath}
        </p>
        <h1 className="mt-3 max-w-2xl text-4xl font-extrabold leading-[1.08] sm:text-5xl">
          {copy.home.headline}
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-neutralink">{copy.home.sub}</p>

        <ul className="mt-8 grid gap-4 sm:grid-cols-3">
          {PATHS.map((path) => (
            <li key={path.id}>
              <Link
                to={`/path/${path.id}`}
                className="flex h-full flex-col rounded-card bg-white p-6 shadow-soft transition-shadow hover:shadow-card"
              >
                <h2 className="text-xl font-bold text-teal">{path.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-neutralink">{path.description}</p>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-6 text-sm text-neutralink">{copy.home.placeholderNote}</p>
      </main>
    </>
  );
}
