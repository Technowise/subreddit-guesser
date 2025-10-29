import { useCallback, useEffect, useState } from 'react';
import type { InitResponse, RandomPostResponse, GuessResponse } from '../../shared/types/api';

interface GameState {
  username: string | null;
  loading: boolean;
  currentPost: RandomPostResponse | null;
  gameResult: GuessResponse | null;
  gameStarted: boolean;
  error: string | null;
}

export const useSubredditGuesser = () => {
  const [state, setState] = useState<GameState>({
    username: null,
    loading: true,
    currentPost: null,
    gameResult: null,
    gameStarted: false,
    error: null,
  });

  const loadFirstVideo = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      loading: true,
      gameResult: null,
      error: null,
      currentPost: null,
    }));
    try {
      console.log('Auto-loading first video...');
      const res = await fetch('/api/random-post');
      if (!res.ok) {
        const errorText = await res.text();
        console.error('API Error:', res.status, errorText);
        throw new Error(`HTTP ${res.status}: ${errorText}`);
      }
      const data: RandomPostResponse = await res.json();
      console.log('Received first video data:', data);
      if (data.type !== 'random-post') throw new Error('Unexpected response');
      setState((prev) => ({
        ...prev,
        currentPost: data,
        loading: false,
        gameStarted: true,
        gameResult: null,
      }));
    } catch (err) {
      console.error('Failed to load first video', err);
      setState((prev) => ({
        ...prev,
        loading: false,
        gameStarted: false,
        currentPost: null,
        gameResult: null,
        error: err instanceof Error ? err.message : 'Failed to load video post',
      }));
    }
  }, []);

  // Initialize the app and auto-load first video
  useEffect(() => {
    const init = async () => {
      try {
        const res = await fetch('/api/init');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: InitResponse = await res.json();
        if (data.type !== 'init') throw new Error('Unexpected response');
        setState((prev) => ({
          ...prev,
          username: data.username,
          loading: false,
        }));

        // Auto-load the first video
        await loadFirstVideo();
      } catch (err) {
        console.error('Failed to init app', err);
        setState((prev) => ({ ...prev, loading: false }));
      }
    };
    void init();
  }, [loadFirstVideo]);

  const startNewGame = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      loading: true,
      gameResult: null,
      error: null,
      currentPost: null,
    }));
    try {
      console.log('Fetching random post...');
      const res = await fetch('/api/random-post');
      if (!res.ok) {
        const errorText = await res.text();
        console.error('API Error:', res.status, errorText);
        throw new Error(`HTTP ${res.status}: ${errorText}`);
      }
      const data: RandomPostResponse = await res.json();
      console.log('Received post data:', data);
      if (data.type !== 'random-post') throw new Error('Unexpected response');
      setState((prev) => ({
        ...prev,
        currentPost: data,
        loading: false,
        gameStarted: true,
        gameResult: null,
      }));
    } catch (err) {
      console.error('Failed to fetch random post', err);
      // Reset to initial state on error
      setState((prev) => ({
        ...prev,
        loading: false,
        gameStarted: false,
        currentPost: null,
        gameResult: null,
        error: err instanceof Error ? err.message : 'Failed to load video post',
      }));
    }
  }, []);

  const submitGuess = useCallback(async (guess: string) => {
    if (!guess.trim()) return;

    setState((prev) => ({ ...prev, loading: true }));
    try {
      const res = await fetch('/api/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: guess.trim() }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: GuessResponse = await res.json();
      if (data.type !== 'guess-result') throw new Error('Unexpected response');
      setState((prev) => ({ ...prev, gameResult: data, loading: false }));
    } catch (err) {
      console.error('Failed to submit guess', err);
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  const skipPost = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, gameResult: null, currentPost: null }));
    try {
      console.log('Skipping to next post...');
      const res = await fetch('/api/random-post');
      if (!res.ok) {
        const errorText = await res.text();
        console.error('API Error:', res.status, errorText);
        throw new Error(`HTTP ${res.status}: ${errorText}`);
      }
      const data: RandomPostResponse = await res.json();
      console.log('Received new post data:', data);
      if (data.type !== 'random-post') throw new Error('Unexpected response');
      setState((prev) => ({
        ...prev,
        currentPost: data,
        loading: false,
        gameResult: null,
      }));
    } catch (err) {
      console.error('Failed to fetch random post', err);
      // On skip error, go back to start screen
      setState((prev) => ({
        ...prev,
        loading: false,
        gameStarted: false,
        currentPost: null,
        gameResult: null,
        error: err instanceof Error ? err.message : 'Failed to load next video post',
      }));
    }
  }, []);

  return {
    ...state,
    startNewGame,
    submitGuess,
    skipPost,
  } as const;
};
