import { context, reddit } from '@devvit/web/server';

export const createPost = async () => {
  const { subredditName } = context;
  if (!subredditName) {
    throw new Error('subredditName is required');
  }

  return await reddit.submitCustomPost({
    splash: {
      // Splash Screen Configuration
      appDisplayName: 'kiro-sub-guesser',
      backgroundUri: 'bg-image-vid.jpg',
      buttonLabel: 'Tap to Start',
      //description: 'Watch video and guess the subreddit it was posted in',
      heading: 'Subreddit Guesser',
      appIconUri: 'default-icon.png',
    },
    postData: {
      gameState: 'initial',
      score: 0,
    },
    subredditName: subredditName,
    title: 'kiro-sub-guesser',
  });
};
