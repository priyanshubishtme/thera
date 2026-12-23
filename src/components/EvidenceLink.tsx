import { Link } from 'react-router-dom';
import { copy } from '../content/copy.en';

interface EvidenceLinkProps {
  evidenceIds: readonly string[];
  className?: string;
  tone?: 'light' | 'dark';
}

/** Small link from an activity screen to its evidence record on /sources. */
export function EvidenceLink({
  evidenceIds,
  className = '',
  tone = 'light',
}: EvidenceLinkProps) {
  if (evidenceIds.length === 0) return null;
  const [firstId, ...otherIds] = evidenceIds;
  const muted = tone === 'dark' ? 'text-cream/75' : 'text-neutralink';
  const linkTone =
    tone === 'dark' ? 'text-cream hover:text-cream/80' : 'text-teal hover:text-teal-deep';

  return (
    <p className={`text-sm ${muted} ${className}`}>
      <Link
        to={`/sources#${firstId}`}
        className={`inline-flex min-h-[44px] items-center font-medium underline underline-offset-4 ${linkTone}`}
      >
        {copy.common.whatBasedOn}
      </Link>
      {otherIds.map((id) => (
        <Link
          key={id}
          to={`/sources#${id}`}
          className={`ml-2 inline-flex min-h-[44px] items-center underline underline-offset-4 ${linkTone}`}
        >
          {id}
        </Link>
      ))}
    </p>
  );
}
