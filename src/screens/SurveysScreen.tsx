import { PlaceholderScreen } from '../components/PlaceholderScreen';
import { copy } from '../content/copy.en';

export function SurveysScreen() {
  return (
    <PlaceholderScreen
      backTo="/"
      title={copy.screens.surveys.title}
      body={copy.screens.surveys.body}
    />
  );
}
