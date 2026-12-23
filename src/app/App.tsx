import { HelpProvider } from '../components/HelpSheet';
import { AgeGate } from './AgeGate';
import { AppRoutes } from './routes';

export function App() {
  return (
    <HelpProvider>
      <AgeGate>
        <AppRoutes />
      </AgeGate>
    </HelpProvider>
  );
}
