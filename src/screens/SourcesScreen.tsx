import { PlaceholderScreen } from '../components/PlaceholderScreen';
import { copy } from '../content/copy.en';

export function SourcesScreen() {
  return (
    <PlaceholderScreen
      backTo="/"
      title={copy.screens.sources.title}
      body={copy.screens.sources.body}
    />
  );
}
