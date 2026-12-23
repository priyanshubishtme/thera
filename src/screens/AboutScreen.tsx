import { PlaceholderScreen } from '../components/PlaceholderScreen';
import { copy } from '../content/copy.en';

export function AboutScreen() {
  return (
    <PlaceholderScreen
      backTo="/"
      title={copy.screens.about.title}
      body={copy.screens.about.body}
    />
  );
}
