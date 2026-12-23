import { useParams } from 'react-router-dom';
import { InvalidPath } from '../components/InvalidPath';
import { PlaceholderScreen } from '../components/PlaceholderScreen';
import { copy } from '../content/copy.en';
import { getPath } from '../content/paths';

export function WriteScreen() {
  const { id } = useParams();
  const path = getPath(id);
  if (!path) return <InvalidPath />;

  return (
    <PlaceholderScreen
      backTo={`/path/${path.id}/story`}
      crumb={`${path.title} · ${copy.screens.write.crumb}`}
      title={copy.screens.write.title}
      body={copy.paths.screenPlaceholder}
    />
  );
}
