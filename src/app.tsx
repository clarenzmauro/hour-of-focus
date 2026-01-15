import React, { useState, useEffect, type JSX } from 'react';
import './app.css';

type AppState = 'goal' | 'prepare' | 'timer' | 'complete';

interface GoalInputProps {
  goal: string;
  setGoal: (goal: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

function GoalInput({ goal, setGoal, onSubmit }: GoalInputProps): JSX.Element {
  return (
    <div className="container">
      <h1 className="prompt">
        If you could only move the needle on one project in the next 60 minutes, which one would make the most impact?
      </h1>
      <form onSubmit={onSubmit} className="goal-form">
        <input
          type="text"
          value={goal}
          onChange={function (e): void { setGoal(e.target.value); }}
          placeholder="Your focus goal..."
          className="goal-input"
          autoFocus
        />
        <button type="submit" className="primary-button">Continue</button>
      </form>
    </div>
  );
}

interface PreparationProps {
  onReady: () => void;
}

function Preparation({ onReady }: PreparationProps): JSX.Element {
  return (
    <div className="container">
      <p className="instruction">
        Remove all distractions - put away gadgets, set phone to Do Not Disturb, put on headphones
      </p>
      <button 
        onClick={onReady} 
        className="primary-button"
      >
        Start Focus Session
      </button>
    </div>
  );
}

interface TimerProps {
  goal: string;
  timeLeft: number;
}

function Timer({ goal, timeLeft }: TimerProps): JSX.Element {
  function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  return (
    <div className="container">
      <p className="goal-display">{goal}</p>
      <div className="timer">{formatTime(timeLeft)}</div>
    </div>
  );
}

interface CompletionProps {
  goal: string;
  onReset: () => void;
}

function Completion({ goal, onReset }: CompletionProps): JSX.Element {
  return (
    <div className="container">
      <p className="goal-display">{goal}</p>
      <div className="timer complete">00:00</div>
      <p className="complete-message">Great job! Session complete.</p>
      <button 
        onClick={onReset} 
        className="primary-button new-session"
      >
        Start New Session
      </button>
    </div>
  );
}

function App(): JSX.Element {
  const [appState, setAppState] = useState<AppState>('goal');
  const [goal, setGoal] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState<number>(3600);
  const [endTime, setEndTime] = useState<number | null>(null);

  useEffect(function (): () => void {
    if (appState !== 'timer' || !endTime) return () => {};

    const interval = window.setInterval(function (): void {
      const now = Date.now();
      const remaining = Math.max(0, Math.ceil((endTime - now) / 1000));
      
      setTimeLeft(remaining);
      
      if (remaining === 0) {
        setAppState('complete');
      }
    }, 100);

    return function (): void {
      clearInterval(interval);
    };
  }, [appState, endTime]);

  function handleGoalSubmit(e: React.FormEvent): void {
    e.preventDefault();
    if (goal.trim()) {
      setAppState('prepare');
    }
  }

  function startSession(): void {
    const durationMs = 3600 * 1000;
    setEndTime(Date.now() + durationMs);
    setTimeLeft(3600);
    setAppState('timer');
  }

  function resetSession(): void {
    setGoal('');
    setTimeLeft(3600);
    setEndTime(null);
    setAppState('goal');
  }

  function renderContent(): JSX.Element {
    switch (appState) {
      case 'goal':
        return <GoalInput goal={goal} setGoal={setGoal} onSubmit={handleGoalSubmit} />;
      case 'prepare':
        return <Preparation onReady={startSession} />;
      case 'timer':
        return <Timer goal={goal} timeLeft={timeLeft} />;
      case 'complete':
        return <Completion goal={goal} onReset={resetSession} />;
    }
  }

  return (
    <div className="app">
      {renderContent()}
    </div>
  );
}

export default App;
