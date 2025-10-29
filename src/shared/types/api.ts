export type InitResponse = {
  type: 'init';
  postId: string;
  username: string;
};

export type RandomPostResponse = {
  type: 'random-post';
  postId: string;
  subreddit: string;
  title: string;
  imageUrl?: string;
  videoUrl?: string;
  isVideo: boolean;
  postUrl: string;
};

export type GuessResponse = {
  type: 'guess-result';
  correct: boolean;
  correctSubreddit: string;
  userGuess: string;
};
