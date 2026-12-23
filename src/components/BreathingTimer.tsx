import { useEffect, useState } from 'react';
import { useVisitState } from '../app/visit';
import { copy } from '../content/copy.en';
import { BREATHING } from '../content/exercises';
import { useDocumentHidden } from '../lib/useDocumentHidden';
import { Button } from './Button';
import { useHelp } from './HelpSheet';

const duration = BREATHING.minutes * 60;

export function BreathingTimer() {
  const [seconds, setSeconds] = useVisitState('breathingSeconds', duration);
  const [running, setRunning] = useState(false);
  const { isHelpOpen } = useHelp();
  const hidden = useDocumentHidden();

  useEffect(() => {
    if (hidden || isHelpOpen || seconds === 0) setRunning(false);
  }, [hidden, isHelpOpen, seconds]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [running, setSeconds]);

  const label = running ? copy.exercise.pauseTimer :
    seconds === duration || seconds === 0 ? copy.exercise.startTimer : copy.exercise.resumeTimer;
  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-2">
        <span role="timer" className="mr-auto text-xl font-bold tabular-nums">
          {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
        </span>
        <Button variant="secondary" onClick={() => {
          if (seconds === 0) setSeconds(duration);
          setRunning(!running);
        }}>{label}</Button>
        {seconds < duration && (
          <Button variant="ghost" onClick={() => {
            setRunning(false);
            setSeconds(duration);
          }}>{copy.exercise.resetTimer}</Button>
        )}
      </div>
      {seconds === 0 && <p role="status" className="mt-2 text-sm">{copy.exercise.timerDone}</p>}
    </div>
  );
}
