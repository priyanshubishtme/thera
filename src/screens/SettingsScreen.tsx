import { PlaceholderScreen } from '../components/PlaceholderScreen';
import { copy } from '../content/copy.en';

export function SettingsScreen() {
  return (
    <PlaceholderScreen
      backTo="/"
      title={copy.screens.settings.title}
      body={copy.screens.settings.body}
    />
  );
}
