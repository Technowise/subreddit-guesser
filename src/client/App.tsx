import { useState } from 'react';
import { navigateTo } from '@devvit/web/client';
import { useSubredditGuesser } from './hooks/useSubredditGuesser';

export const App = () => {
  const { username, loading, currentPost, gameResult, gameStarted, startNewGame, submitGuess, skipPost, error } = useSubredditGuesser();
  const [guess, setGuess] = useState('');

  const handleSubmitGuess = () => {
    if (guess.trim()) {
      submitGuess(guess);
    }
  };

  const handleNewGame = () => {
    setGuess('');
    startNewGame();
  };

  const handleSkipPost = () => {
    setGuess('');
    skipPost();
  };

  if (loading && !gameStarted) {
    return (
      <div className="flex relative flex-col justify-center items-center min-h-screen gap-4 bg-white">
        <h3 className="text-3xl font-bold text-center text-gray-900">
          🎯 Subreddit Guesser
        </h3>
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex relative flex-col justify-center items-center min-h-screen gap-6 p-4 bg-white">
      <div className="flex flex-col items-center gap-2 bg-white">
        {username && !loading && (
          <p className="text-lg text-center text-gray-600">
            Hey {username}! Guess which subreddit this is from:
          </p>
        )}
      </div>

      {!gameStarted ? (
        <div className="flex flex-col items-center gap-4">
          <img className="object-contain w-1/3 max-w-[200px] mx-auto" src="/snoo.png" alt="Snoo" />
          <p className="text-center text-gray-600 max-w-md">
            I'll show you a random video post from popular subreddits. Your job is to guess which subreddit it came from!
          </p>
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded max-w-md">
              <strong>Error:</strong> {error}
            </div>
          )}
          <button
            className="bg-[#d93900] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#b8310a] transition-colors"
            onClick={handleNewGame}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Tap to Start'}
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-6 w-full max-w-2xl">
          {loading && !currentPost ? (
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 border-4 border-[#d93900] border-t-transparent rounded-full animate-spin"></div>
              <p className="text-lg text-gray-600">Loading new video...</p>
            </div>
          ) : currentPost ? (
            <div className="flex flex-col items-center gap-4 w-full">
              <div className="w-full max-w-lg">
                {currentPost.videoUrl ? (
                  <video
                    className="w-full max-h-96 object-contain rounded-lg shadow-lg"
                    autoPlay
                    loop
                    controls
                    src={currentPost.videoUrl}
                    onError={(e) => {
                      console.error('Video failed to load:', currentPost.videoUrl);
                      console.error('Error:', e);
                    }}
                    onLoadStart={() => console.log('Video loading started:', currentPost.videoUrl)}
                    onCanPlay={() => console.log('Video can play:', currentPost.videoUrl)}
                    onLoadedMetadata={(e) => {
                      const video = e.target as HTMLVideoElement;
                      video.volume = 1.0;
                      video.muted = false;
                    }}
                  />
                ) : currentPost.imageUrl ? (
                  <img
                    className="w-full max-h-96 object-contain rounded-lg shadow-lg"
                    src={currentPost.imageUrl}
                    alt="Post content"
                    onError={(e) => {
                      console.error('Image failed to load:', currentPost.imageUrl);
                      console.error('Error:', e);
                    }}
                  />
                ) : (
                  <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                    <span className="text-gray-500">No media available</span>
                    <br />
                    <small className="text-gray-400 mt-2">
                      Debug: isVideo={currentPost.isVideo ? 'true' : 'false'},
                      hasVideoUrl={currentPost.videoUrl ? 'true' : 'false'},
                      hasImageUrl={currentPost.imageUrl ? 'true' : 'false'}
                    </small>
                  </div>
                )}
              </div>

              {!gameResult && (
                <div className="flex flex-col items-center gap-3 w-full max-w-md">
                  <div className="flex gap-2 w-full">
                    <input
                      type="text"
                      value={guess}
                      onChange={(e) => setGuess(e.target.value)}
                      placeholder=""
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#d93900] focus:border-transparent"
                      onKeyPress={(e) => e.key === 'Enter' && handleSubmitGuess()}
                      disabled={loading}
                    />
                    <button
                      onClick={handleSubmitGuess}
                      disabled={loading || !guess.trim()}
                      className="bg-[#d93900] text-white px-6 py-2 rounded-lg font-semibold hover:bg-[#b8310a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? '...' : 'Submit'}
                    </button>
                  </div>
                  <button
                    onClick={handleSkipPost}
                    disabled={loading}
                    className="bg-gray-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Loading...' : 'Skip This Post'}
                  </button>
                </div>
              )}

              {gameResult && (
                <div className="flex flex-col items-center gap-4 p-6 bg-gray-50 rounded-lg">
                  <div className={`text-xl font-bold ${gameResult.correct ? 'text-green-600' : 'text-red-600'}`}>
                    {gameResult.correct ? '🎉 Congrats, you guessed it right!' : '❌ Sorry, that is not the correct subreddit'}
                  </div>
                  <div className="text-lg text-gray-700">
                    <span className="font-semibold">Your guess:</span> r/{gameResult.userGuess}
                  </div>
                  <div className="text-lg text-gray-700">
                    <span className="font-semibold">Correct answer:</span> r/{gameResult.correctSubreddit}
                  </div>
                  <button
                    onClick={handleNewGame}
                    disabled={loading}
                    className="bg-[#d93900] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#b8310a] transition-colors mt-2"
                  >
                    {loading ? 'Loading...' : 'Play Next Video'}
                  </button>
                  <button
                    onClick={() => navigateTo(currentPost.postUrl)}
                    className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors mt-2"
                  >
                    View Original Post
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}


    </div>
  );
};
