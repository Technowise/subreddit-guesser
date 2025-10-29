import express from 'express';
import { InitResponse, RandomPostResponse, GuessResponse } from '../shared/types/api';
import { redis, reddit, createServer, context, getServerPort } from '@devvit/web/server';
import { createPost } from './core/post';

const app = express();

// Middleware for JSON body parsing
app.use(express.json());
// Middleware for URL-encoded body parsing
app.use(express.urlencoded({ extended: true }));
// Middleware for plain text body parsing
app.use(express.text());

const router = express.Router();

router.get<{ postId: string }, InitResponse | { status: string; message: string }>(
  '/api/init',
  async (_req, res): Promise<void> => {
    const { postId } = context;

    if (!postId) {
      console.error('API Init Error: postId not found in devvit context');
      res.status(400).json({
        status: 'error',
        message: 'postId is required but missing from context',
      });
      return;
    }

    try {
      const username = await reddit.getCurrentUsername();

      res.json({
        type: 'init',
        postId: postId,
        username: username ?? 'anonymous',
      });
    } catch (error) {
      console.error(`API Init Error for post ${postId}:`, error);
      let errorMessage = 'Unknown error during initialization';
      if (error instanceof Error) {
        errorMessage = `Initialization failed: ${error.message}`;
      }
      res.status(400).json({ status: 'error', message: errorMessage });
    }
  }
);

router.get<{}, RandomPostResponse | { status: string; message: string }>(
  '/api/random-post',
  async (_req, res): Promise<void> => {
    try {
      // Subreddits known to have good video content
      const videoSubreddits = ['WTF', 'Unexpected', 'funny', 'interestingasfuck', 'BeAmazed', 'maybemaybemaybe', 'holdmybeer', 'IdiotsInCars', 'AnimalsBeingBros', 'NatureIsFuckingLit'];
      
      let allVideoPosts: any[] = [];
      
      // Fetch posts from each video-heavy subreddit
      for (const subreddit of videoSubreddits) {
        try {
          console.log(`Fetching posts from r/${subreddit}...`);
          const posts = await reddit.getHotPosts({
            subredditName: subreddit,
            limit: 25,
          }).all();

          // Filter for posts with Reddit videos that have fallback URLs
          const videoPosts = posts.filter(post => {
            return (post as any).secureMedia && (post as any).secureMedia.redditVideo && (post as any).secureMedia.redditVideo.fallbackUrl;
          });

          console.log(`Found ${videoPosts.length} video posts in r/${subreddit}`);
          
          // Debug: Let's see what kind of posts we have in this subreddit
          const debugPosts = posts.slice(0, 5).map(post => ({
            title: post.title.substring(0, 30),
            hasMedia: !!(post as any).media,
            hasSecureMedia: !!(post as any).secureMedia,
            hasRedditVideo: !!((post as any).secureMedia && (post as any).secureMedia.redditVideo),
            hasFallbackUrl: !!((post as any).secureMedia && (post as any).secureMedia.redditVideo && (post as any).secureMedia.redditVideo.fallbackUrl),
          }));
          console.log(`Sample posts from r/${subreddit}:`, debugPosts);
          
          allVideoPosts.push(...videoPosts);
        } catch (error) {
          console.error(`Error fetching from r/${subreddit}:`, error);
          // Continue with other subreddits even if one fails
        }
      }

      console.log(`Total video posts found: ${allVideoPosts.length}`);
      
      if (allVideoPosts.length === 0) {
        res.status(404).json({
          status: 'error',
          message: 'No video posts found in any of the target subreddits',
        });
        return;
      }

      // Get list of posts already shown to this user
      const shownPostsKey = `game:${context.postId}:shown_posts`;
      const shownPostsStr = await redis.get(shownPostsKey);
      const shownPosts = shownPostsStr ? JSON.parse(shownPostsStr) : [];
      
      console.log(`User has seen ${shownPosts.length} posts already`);

      // Filter out posts that have already been shown
      const unseenPosts = allVideoPosts.filter(post => !shownPosts.includes(post.id));
      
      console.log(`${unseenPosts.length} unseen posts available`);

      // If all posts have been shown, reset the list and use all posts again
      let availablePosts = unseenPosts;
      if (unseenPosts.length === 0) {
        console.log('All posts have been shown, resetting the list');
        availablePosts = allVideoPosts;
        await redis.del(shownPostsKey); // Clear the shown posts list
      }

      // Pick a random post from available posts
      const randomPost = availablePosts[Math.floor(Math.random() * availablePosts.length)];
      
      // Store the correct answer in Redis for this session
      await redis.set(`game:${context.postId}:answer`, randomPost.subredditName);

      // Add this post to the list of shown posts
      const updatedShownPosts = [...shownPosts, randomPost.id];
      await redis.set(shownPostsKey, JSON.stringify(updatedShownPosts));

      // Use Reddit video fallback URL for proper MP4 playback
      const videoUrl = (randomPost as any).secureMedia.redditVideo.fallbackUrl;

      console.log(`Selected post: "${randomPost.title}" from r/${randomPost.subredditName}`);
      console.log(`Video URL: ${videoUrl}`);
      console.log(`Updated shown posts count: ${updatedShownPosts.length}`);

      res.json({
        type: 'random-post',
        postId: randomPost.id,
        subreddit: randomPost.subredditName,
        title: randomPost.title,
        videoUrl: videoUrl,
        isVideo: true,
        postUrl: `https://reddit.com${randomPost.permalink}`,
      });
    } catch (error) {
      console.error('Error fetching random post:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to fetch random post',
      });
    }
  }
);

router.post<{}, GuessResponse | { status: string; message: string }, { guess: string }>(
  '/api/guess',
  async (req, res): Promise<void> => {
    const { postId } = context;
    if (!postId) {
      res.status(400).json({
        status: 'error',
        message: 'postId is required',
      });
      return;
    }

    try {
      const { guess } = req.body;
      if (!guess) {
        res.status(400).json({
          status: 'error',
          message: 'Guess is required',
        });
        return;
      }

      // Get the correct answer from Redis
      const correctSubreddit = await redis.get(`game:${postId}:answer`);
      if (!correctSubreddit) {
        res.status(400).json({
          status: 'error',
          message: 'No active game found',
        });
        return;
      }

      // Normalize both strings for comparison (lowercase, remove r/ prefix)
      const normalizeSubreddit = (sub: string) => 
        sub.toLowerCase().replace(/^r\//, '');

      const normalizedGuess = normalizeSubreddit(guess);
      const normalizedCorrect = normalizeSubreddit(correctSubreddit);
      const isCorrect = normalizedGuess === normalizedCorrect;

      res.json({
        type: 'guess-result',
        correct: isCorrect,
        correctSubreddit,
        userGuess: guess,
      });
    } catch (error) {
      console.error('Error processing guess:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to process guess',
      });
    }
  }
);

router.post('/internal/on-app-install', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      status: 'success',
      message: `Post created in subreddit ${context.subredditName} with id ${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});

router.post('/internal/menu/post-create', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});

// Use router middleware
app.use(router);

// Get port from environment variable with fallback
const port = getServerPort();

const server = createServer(app);
server.on('error', (err) => console.error(`server error; ${err.stack}`));
server.listen(port);
