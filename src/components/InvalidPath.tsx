import { Link } from 'react-router-dom';
import { copy } from '../content/copy.en';
import { buttonClasses } from './Button';
import { Header } from './Header';

export function InvalidPath() {
  return (
    <>
      <Header backTo="/" />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-column flex-1 flex-col justify-center px-4 pb-10 pt-8 focus:outline-none"
      >
        <h1 className="text-3xl font-extrabold leading-tight">{copy.paths.invalidTitle}</h1>
        <p className="mt-3 text-base leading-relaxed text-neutralink">{copy.paths.invalidBody}</p>
        <Link to="/" className={buttonClasses('primary', 'mt-6 self-start')}>
          {copy.paths.goHome}
        </Link>
      </main>
    </>
  );
}
