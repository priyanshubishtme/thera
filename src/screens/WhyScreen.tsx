import { useParams } from 'react-router-dom';
import { InvalidPath } from '../components/InvalidPath';
import { PlaceholderScreen } from '../components/PlaceholderScreen';
import { copy } from '../content/copy.en';
import { getPath } from '../content/paths';

export function WhyScreen() {
  const { id } = useParams();
  const path = getPath(id);
  if (!path) return <InvalidPath />;

  return (
    <PlaceholderScreen
      backTo={`/path/${path.id}/practice`}
      crumb={`${path.title} · ${copy.screens.why.crumb}`}
      title={copy.screens.why.title}
      body={copy.paths.screenPlaceholder}
    />
  );
}
