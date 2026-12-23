import { useParams } from 'react-router-dom';
import { InvalidPath } from '../components/InvalidPath';
import { PlaceholderScreen } from '../components/PlaceholderScreen';
import { copy } from '../content/copy.en';
import { getPath } from '../content/paths';

export function ExerciseScreen() {
  const { id } = useParams();
  const path = getPath(id);
  if (!path) return <InvalidPath />;

  return (
    <PlaceholderScreen
      backTo={`/path/${path.id}/write`}
      crumb={`${path.title} · ${copy.screens.exercise.crumb}`}
      title={copy.screens.exercise.title}
      body={copy.paths.screenPlaceholder}
    />
  );
}
