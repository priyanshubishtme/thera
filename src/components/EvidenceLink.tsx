import { Link } from 'react-router-dom';
import { copy } from '../content/copy.en';

interface EvidenceLinkProps {
  evidenceIds: string[];
  className?: string;
}

/** Small link from an activity screen to its evidence record on /sources. */
export function EvidenceLink({ evidenceIds, className = '' }: EvidenceLinkProps) {
  if (evidenceIds.length === 0) return null;
  const [firstId, ...otherIds] = evidenceIds;

  return (
    <p className={`text-sm text-neutralink ${className}`}>
      <Link
        to={`/sources#${firstId}`}
        className="inline-flex min-h-[44px] items-center font-medium text-teal underline underline-offset-4 hover:text-teal-deep"
      >
        {copy.common.whatBasedOn}
      </Link>
      {otherIds.map((id) => (
        <Link
          key={id}
          to={`/sources#${id}`}
          className="ml-2 inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-teal-deep"
        >
          {id}
        </Link>
      ))}
    </p>
  );
}
