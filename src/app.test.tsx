import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import App from './app';

describe('App', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Set a consistent start time for Date.now()
    vi.setSystemTime(new Date('2026-01-15T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Phase 1: Goal Input', () => {
    it('renders the initial prompt correctly', () => {
      render(<App />);
      expect(screen.getByText(/If you could only move the needle on one project/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/Your focus goal.../i)).toBeInTheDocument();
    });

    it('updates input value when typing', () => {
      render(<App />);
      const input = screen.getByPlaceholderText(/Your focus goal.../i) as HTMLInputElement;
      fireEvent.change(input, { target: { value: 'Learn Vitest' } });
      expect(input.value).toBe('Learn Vitest');
    });

    it('does not transition if the goal is empty', () => {
      render(<App />);
      const button = screen.getByText(/Continue/i);
      fireEvent.click(button);
      
      // Should still be on Phase 1
      expect(screen.getByPlaceholderText(/Your focus goal.../i)).toBeInTheDocument();
      expect(screen.queryByText(/Remove all distractions/i)).not.toBeInTheDocument();
    });

    it('does not transition if the goal is only whitespace', () => {
      render(<App />);
      const input = screen.getByPlaceholderText(/Your focus goal.../i);
      const button = screen.getByText(/Continue/i);
      
      fireEvent.change(input, { target: { value: '   ' } });
      fireEvent.click(button);
      
      expect(screen.getByPlaceholderText(/Your focus goal.../i)).toBeInTheDocument();
    });
  });

  describe('Phase 2: Preparation', () => {
    it('displays all distraction removal instructions', () => {
      render(<App />);
      fireEvent.change(screen.getByPlaceholderText(/Your focus goal.../i), { target: { value: 'Work' } });
      fireEvent.click(screen.getByText(/Continue/i));

      const instruction = screen.getByText(/Remove all distractions/i);
      expect(instruction).toHaveTextContent(/put away gadgets/i);
      expect(instruction).toHaveTextContent(/set phone to Do Not Disturb/i);
      expect(instruction).toHaveTextContent(/put on headphones/i);
      expect(screen.getByText(/Start Focus Session/i)).toBeInTheDocument();
    });
  });

  describe('Phase 3: Timer', () => {
    it('displays the goal and starts at 60:00', () => {
      render(<App />);
      fireEvent.change(screen.getByPlaceholderText(/Your focus goal.../i), { target: { value: 'Deep Work' } });
      fireEvent.click(screen.getByText(/Continue/i));
      fireEvent.click(screen.getByText(/Start Focus Session/i));

      expect(screen.getByText('Deep Work')).toBeInTheDocument();
      expect(screen.getByText('60:00')).toBeInTheDocument();
    });

    it('updates time based on Date.now() to ensure accuracy', () => {
      render(<App />);
      fireEvent.change(screen.getByPlaceholderText(/Your focus goal.../i), { target: { value: 'Accurate Timer' } });
      fireEvent.click(screen.getByText(/Continue/i));
      fireEvent.click(screen.getByText(/Start Focus Session/i));

      // Advance clock by 1.5 seconds
      act(() => {
        vi.advanceTimersByTime(1500);
      });
      
      // Math.ceil((3600000 - 1500) / 1000) = Math.ceil(3598.5) = 3599
      // 3599 seconds is 59:59
      expect(screen.getByText('59:59')).toBeInTheDocument();
    });

    it('shows 00:00 immediately when time is up', () => {
      render(<App />);
      fireEvent.change(screen.getByPlaceholderText(/Your focus goal.../i), { target: { value: 'End Game' } });
      fireEvent.click(screen.getByText(/Continue/i));
      fireEvent.click(screen.getByText(/Start Focus Session/i));

      act(() => {
        vi.advanceTimersByTime(3600 * 1000);
      });

      expect(screen.getByText('00:00')).toBeInTheDocument();
      expect(screen.getByText(/Great job! Session complete./i)).toBeInTheDocument();
    });
  });

  describe('Phase 4: Completion and Reset', () => {
    it('shows the goal on the completion screen', () => {
      render(<App />);
      fireEvent.change(screen.getByPlaceholderText(/Your focus goal.../i), { target: { value: 'Completed Project' } });
      fireEvent.click(screen.getByText(/Continue/i));
      fireEvent.click(screen.getByText(/Start Focus Session/i));

      act(() => {
        vi.advanceTimersByTime(3600 * 1000);
      });

      expect(screen.getByText('Completed Project')).toBeInTheDocument();
    });

    it('resets the app to the initial state when "Start New Session" is clicked', () => {
      render(<App />);
      fireEvent.change(screen.getByPlaceholderText(/Your focus goal.../i), { target: { value: 'Session 1' } });
      fireEvent.click(screen.getByText(/Continue/i));
      fireEvent.click(screen.getByText(/Start Focus Session/i));

      act(() => {
        vi.advanceTimersByTime(3600 * 1000);
      });

      const resetButton = screen.getByText(/Start New Session/i);
      fireEvent.click(resetButton);

      expect(screen.getByText(/If you could only move the needle on one project/i)).toBeInTheDocument();
      const input = screen.getByPlaceholderText(/Your focus goal.../i) as HTMLInputElement;
      expect(input.value).toBe('');
    });
  });
});
