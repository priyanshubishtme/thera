import { useEffect, useState } from 'react';

/** True while the tab is hidden, so animation can pause. */
export function useDocumentHidden(): boolean {
  const [hidden, setHidden] = useState<boolean>(
    () => typeof document !== 'undefined' && document.hidden,
  );

  useEffect(() => {
    const onChange = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);

  return hidden;
}
