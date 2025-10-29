## Subreddit Guesser

An interactive guessing game built for Reddit where players watch videos and try to guess which subreddit they came from.

## How to Play

1. **Watch the Video**: A random video from popular subreddits will start playing automatically
2. **Make Your Guess**: Enter the subreddit name you think the video is from
3. **Get Feedback**: See if you guessed correctly and learn the actual subreddit
4. **Explore**: Click "View Original Post" to see the full Reddit post with comments
5. **Continue Playing**: Skip videos or play the next one to keep the game going

## Game Features
- **Smart post tracking** - no duplicate videos until you've seen them all
- **10 popular subreddits** including funny, WTF, AnimalsBeingBros, Unexpected, and more
- **Direct links** to original Reddit posts
- **Clean, mobile-friendly interface**

## Technology Stack

- [Devvit](https://developers.reddit.com/): Reddit's developer platform for building immersive games
- [React](https://react.dev/): Frontend UI framework
- [Express](https://expressjs.com/): Backend API server
- [Redis](https://redis.io/): Data persistence for game state and post tracking
- [Vite](https://vite.dev/): Build tool and development server
- [Tailwind CSS](https://tailwindcss.com/): Styling framework
- [TypeScript](https://www.typescriptlang.org/): Type safety and better development experience

## Getting Started

### Prerequisites
- Node.js 22 or higher
- Reddit account connected to Reddit Developers
- Devvit CLI installed and authenticated

### Development Setup

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd subreddit-guesser
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```
   This will create a test subreddit and provide a playtest URL where you can test the game.

3. **Build for Production**
   ```bash
   npm run build
   ```

## Available Commands

- `npm run dev`: Start development server with live Reddit integration
- `npm run build`: Build client and server for production
- `npm run deploy`: Upload new version to Reddit
- `npm run launch`: Publish app for Reddit review
- `npm run login`: Authenticate with Reddit developers
- `npm run check`: Run type checking, linting, and formatting

## Game Configuration

The game pulls videos from these subreddits:
- r/WTF - Unexpected/shocking content
- r/Unexpected - Surprising moments  
- r/funny - Humorous content
- r/interestingasfuck - Fascinating content
- r/BeAmazed - Amazing/impressive content
- r/maybemaybemaybe - Suspenseful content
- r/holdmybeer - Risky/silly stunts
- r/IdiotsInCars - Driving fails
- r/AnimalsBeingBros - Animals helping others
- r/NatureIsFuckingLit - Amazing nature/wildlife

## Project Structure

```
src/
├── client/          # React frontend
│   ├── hooks/       # Custom React hooks
│   └── App.tsx      # Main game component
├── server/          # Express backend
│   ├── core/        # Business logic
│   └── index.ts     # API endpoints
└── shared/          # Shared types and utilities
    └── types/       # TypeScript type definitions
```

## Development Tools

This project includes pre-configured development tools:
- **Cursor IDE integration** with Devvit MCP support
- **TypeScript** for type safety
- **ESLint** for code quality
- **Prettier** for code formatting
- **Tailwind CSS** for responsive styling
