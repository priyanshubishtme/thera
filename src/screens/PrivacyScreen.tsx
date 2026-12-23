import { PlaceholderScreen } from '../components/PlaceholderScreen';
import { copy } from '../content/copy.en';

export function PrivacyScreen() {
  return (
    <PlaceholderScreen
      backTo="/"
      title={copy.screens.privacy.title}
      body={copy.screens.privacy.body}
    />
  );
}
