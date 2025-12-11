# SoccerLeague ⚽

A decentralized fantasy football prediction platform built on **Celo Sepolia Testnet**. Compete head-to-head in Premier League matches, stake CELO, predict outcomes, and win rewards.

## 🎯 Project Overview

SoccerLeague is a Web3 fantasy football platform where users can:
- Create matches by placing bets on upcoming Premier League fixtures
- Join existing matches by matching the stake and selecting an opposing prediction
- Compete in head-to-head predictions (Home Win, Draw, Away Win)
- Win the entire prize pool when your prediction is correct
- Track your match history, wins, and earnings

## 📖 User Story

**Alice** wants to bet on an upcoming Arsenal vs Chelsea match. She:
1. Connects her wallet to SoccerLeague on Celo Sepolia
2. Browses available matches on the Dashboard
3. Creates a new match by selecting the fixture, staking 0.1 CELO, and predicting "Home Win" (Arsenal)
4. Waits for another user to join with the same stake and an opposing prediction

**Bob** sees Alice's open match and:
1. Joins the match by staking 0.1 CELO and predicting "Away Win" (Chelsea)
2. The match automatically moves to "Active Matches" once both bets are placed

**After the match finishes:**
- The backend oracle service automatically fetches the final score from the FPL API
- The result is automatically submitted to the ResultsConsumer contract
- The PredictionContract automatically settles the match and distributes winnings
- Alice automatically receives the prize pool if Arsenal wins, Bob receives it if Chelsea wins, or both get refunded if it's a draw
- No manual intervention required - fully autonomous!

## 🏗️ Architecture

### Smart Contracts (Celo Sepolia)

- **`ResultsConsumer.sol`** - Chainlink Functions consumer contract that stores match results on-chain
  - Receives match results from backend oracle service
  - Supports Chainlink Functions for automated data fetching (optional)
  - Authorized callers can submit results via `setResultFromBackend()`
  - Automatically triggers settlement in PredictionContract when results are submitted
  - Stores: gameweek, matchId, homeScore, awayScore, status

- **`PredictionContract.sol`** - Main betting contract
  - Users place bets by sending CELO directly
  - Groups bets into matches (same gameweek + matchId)
  - Automatically settles matches when results are submitted to ResultsConsumer
  - Distributes winnings to winners automatically
  - Retains platform fee (5% default) for contract owner

### Backend Oracle Service

**Autonomous Oracle System:**

The backend oracle service provides autonomous match result submission and settlement:

- **ResultsConsumer Contract** - On-chain storage for match results with automatic settlement
- **Backend Oracle Service** - Node.js service that:
  - Polls FPL API every 5 minutes for match results
  - Stores matches in MongoDB
  - Automatically submits finished matches to the ResultsConsumer contract
  - Automatically triggers settlement in PredictionContract
  - Tracks submissions to prevent duplicates
  - Fully autonomous - no manual intervention required

**Tech Stack:**
- Node.js with Express
- MongoDB with Mongoose
- ethers.js for contract interactions
- node-cron for scheduled jobs
- FPL API for match data

### Frontend (React + TypeScript)

- **React 18** with TypeScript
- **Wagmi + RainbowKit** for wallet connections
- **Tailwind CSS + shadcn/ui** for UI components
- **Vite** for build tooling
- Real-time match data from smart contracts
- Transaction explorer links (Celo Sepolia Blockscout)

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- MongoDB (local or Atlas)
- Wallet with CELO on Celo Sepolia testnet
- Git

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd soccerleague

# Install contract dependencies
cd contracts
npm install

# Install client dependencies
cd ../client
npm install

# Install backend dependencies
cd ../backend
npm install
```

### Configuration

#### 1. Contracts

```bash
cd contracts
cp .env.example .env
```

Edit `contracts/.env`:
```env
PRIVATE_KEY=your_private_key_here
CELO_SEPOLIA_RPC_URL=https://forno.celo-sepolia.celo-testnet.org
```

#### 2. Backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/soccerleague
CELO_SEPOLIA_RPC_URL=https://forno.celo-sepolia.celo-testnet.org
RESULTS_CONSUMER_ADDRESS=0xe3c439b6e1e97ACBef706619137Dc82b3B72792D
PREDICTION_CONTRACT_ADDRESS=0x9e6b1aeFb0B84964532954166586B46C846fcb09
ORACLE_PRIVATE_KEY=your_oracle_private_key_here
```

#### 3. Client

```bash
cd client
cp .env.example .env
```

Edit `client/.env`:
```env
VITE_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id
VITE_CHAIN_ID=11142220
VITE_RPC_URL=https://forno.celo-sepolia.celo-testnet.org
VITE_RESULTS_CONSUMER_ADDRESS=0xe3c439b6e1e97ACBef706619137Dc82b3B72792D
VITE_PREDICTION_CONTRACT_ADDRESS=0x9e6b1aeFb0B84964532954166586B46C846fcb09
```

### Deployment

#### Deploy Contracts

```bash
cd contracts
npm run deploy:celo-sepolia
```

This will deploy:
- ResultsConsumer
- PredictionContract

The deployment script automatically updates all `.env` files (contracts, backend, client) with the deployed addresses.

#### Start Backend Oracle Service

```bash
cd backend
npm start
```

The service will:
- Connect to MongoDB
- Poll FPL API every 5 minutes
- Automatically submit finished matches to ResultsConsumer
- Automatically trigger settlement in PredictionContract
- Distribute winnings to winners without manual intervention

#### Start Frontend

```bash
cd client
npm run dev
```

Visit `http://localhost:8080`

## 📁 Project Structure

```
soccerleague/
├── contracts/          # Smart contracts (Hardhat)
│   ├── contracts/      # Solidity contracts
│   ├── scripts/        # Deployment scripts
│   └── test/           # Contract tests
├── backend/            # Oracle service
│   ├── src/
│   │   ├── services/   # FPL API, contract, oracle services
│   │   ├── models/     # MongoDB models
│   │   └── scripts/    # Test scripts
│   └── abis/           # Contract ABIs
└── client/             # React frontend
    ├── src/
    │   ├── components/ # React components
    │   ├── hooks/     # Custom hooks
    │   ├── pages/     # Page components
    │   └── lib/       # Configuration & utilities
    └── public/        # Static assets
```

## 🔗 Deployed Contracts (Celo Sepolia)

- **ResultsConsumer**: [`0xe3c439b6e1e97ACBef706619137Dc82b3B72792D`](https://sepolia.celoscan.io/address/0xe3c439b6e1e97ACBef706619137Dc82b3B72792D#code) ✅ Verified
- **PredictionContract**: [`0x9e6b1aeFb0B84964532954166586B46C846fcb09`](https://sepolia.celoscan.io/address/0x9e6b1aeFb0B84964532954166586B46C846fcb09#code) ✅ Verified
- **Network**: Celo Sepolia (Chain ID: 11142220)
- **Explorer**: [Celo Sepolia Celoscan](https://sepolia.celoscan.io)

## 🛠️ Tech Stack

### Smart Contracts
- Solidity 0.8.20
- Hardhat
- OpenZeppelin Contracts
- ethers.js

### Backend
- Node.js
- MongoDB + Mongoose
- ethers.js
- node-cron
- axios

### Frontend
- React 18
- TypeScript
- Vite
- Wagmi v2
- RainbowKit
- Tailwind CSS
- shadcn/ui
- Sonner (toasts)

## 📝 Key Features

### Current Features

- ✅ **Head-to-Head Predictions** - Create and join matches with custom stakes
- ✅ **Match Result Predictions** - Predict Home Win, Draw, or Away Win for Premier League fixtures
- ✅ **Real-time Match Status** - Track match status (Open, Active, Completed) in real-time
- ✅ **Autonomous Oracle System** - Fully automated result submission from FPL API
- ✅ **Automatic Settlement** - Matches settle automatically when results are submitted
- ✅ **Instant Winner Payouts** - Winners receive payouts automatically (no manual intervention)
- ✅ **Platform Fee Management** - Configurable platform fees (5% default)
- ✅ **Network Toggle** - Switch between Testnet and Mainnet seamlessly
- ✅ **Transaction Explorer Links** - View all transactions on Celoscan
- ✅ **Match History Tracking** - Complete history of your matches and bets
- ✅ **Production-Ready Contracts** - Reentrancy guards and comprehensive security measures

### Coming Soon 🚀

- 🔜 **Fantasy Team Integration** - Build and manage your fantasy Premier League team
- 🔜 **Player Performance Bets** - Bet on individual player performances (goals, assists, clean sheets)
- 🔜 **Gameweek Leaderboards** - Compete in weekly leaderboards with prizes
- 🔜 **Multi-Match Parlays** - Combine multiple match predictions for higher rewards
- 🔜 **Team-Specific Challenges** - Special challenges for your favorite Premier League teams
- 🔜 **Live Match Betting** - Place bets during live matches with dynamic odds
- 🔜 **Social Features** - Follow friends, share predictions, and create private leagues
- 🔜 **NFT Rewards** - Earn collectible NFTs for achievements and milestones
- 🔜 **Staking Rewards** - Stake CELO to earn platform rewards and governance tokens
- 🔜 **Mobile App** - Native mobile app for iOS and Android
- 🔜 **Advanced Analytics** - Detailed statistics, trends, and prediction insights
- 🔜 **Referral Program** - Earn rewards for inviting friends to the platform

## 🔐 Security Notes

- Never commit `.env` files (already in `.gitignore`)
- Keep private keys secure
- Use different keys for different environments
- Backend wallet must be authorized in ResultsConsumer contract (via `addAuthorizedCaller`)
- Contracts include reentrancy guards and input validation
- Platform fees are configurable by contract owner

## 📚 Documentation

- **Backend**: See `backend/AUTONOMOUS_SETUP.md` for autonomous oracle service setup
- **Contracts**: See `contracts/VERIFIED_CONTRACTS.md` for verified contract details
- **Client**: See `client/README.md` for frontend setup

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT

## 🙏 Acknowledgments

- FPL API for match data
- Celo Foundation for testnet infrastructure
- OpenZeppelin for secure contract libraries

