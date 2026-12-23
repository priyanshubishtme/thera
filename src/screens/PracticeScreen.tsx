import { useParams } from 'react-router-dom';
import { InvalidPath } from '../components/InvalidPath';
import { PlaceholderScreen } from '../components/PlaceholderScreen';
import { copy } from '../content/copy.en';
import { getPath } from '../content/paths';

export function PracticeScreen() {
  const { id } = useParams();
  const path = getPath(id);
  if (!path) return <InvalidPath />;

  return (
    <PlaceholderScreen
      backTo={`/path/${path.id}/exercise`}
      crumb={`${path.title} · ${copy.screens.practice.crumb}`}
      title={copy.screens.practice.title}
      body={copy.paths.screenPlaceholder}
    />
  );
}
