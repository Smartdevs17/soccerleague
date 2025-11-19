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
- The backend oracle service fetches the final score from the FPL API
- The result is submitted to the smart contract
- Winners can settle the match and receive their share of the prize pool
- Alice wins if Arsenal wins, Bob wins if Chelsea wins, or both get refunded if it's a draw

## 🏗️ Architecture

### Smart Contracts (Celo Sepolia)

- **`CustomResultsOracle.sol`** - Custom oracle contract that stores match results on-chain
  - Authorized oracles can submit match results
  - Owner can update results for corrections
  - Stores: gameweek, matchId, homeScore, awayScore, status

- **`PredictionContract.sol`** - Main betting contract
  - Users place bets by sending CELO directly
  - Groups bets into matches (same gameweek + matchId)
  - Settles matches based on results from CustomResultsOracle
  - Distributes winnings to correct predictions

### Backend Oracle Service

**Why a Custom Oracle?**

Celo Alfajores testnet is deprecated, and Chainlink Functions only supports Alfajores (not Celo Sepolia). To work on Celo Sepolia, we built:

- **Custom Oracle Contract** - On-chain storage for match results
- **Backend Oracle Service** - Node.js service that:
  - Polls FPL API every 5 minutes for match results
  - Stores matches in MongoDB
  - Automatically submits finished matches to the CustomResultsOracle contract
  - Tracks submissions to prevent duplicates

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
CUSTOM_RESULTS_ORACLE_ADDRESS=0x816B6a402cC26F0D5B3b28794061C75BC673490f
PREDICTION_CONTRACT_ADDRESS=0xfBa3E093ad88Ad56abd90956Bc383898bb85e0b2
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
VITE_RESULTS_CONSUMER_ADDRESS=0x816B6a402cC26F0D5B3b28794061C75BC673490f
VITE_PREDICTION_CONTRACT_ADDRESS=0xfBa3E093ad88Ad56abd90956Bc383898bb85e0b2
```

### Deployment

#### Deploy Contracts

```bash
cd contracts
npm run deploy:celo-sepolia
```

This will deploy:
- CustomResultsOracle
- PredictionContract

Update `.env` files with the deployed addresses.

#### Start Backend Oracle Service

```bash
cd backend
npm start
```

The service will:
- Connect to MongoDB
- Poll FPL API every 5 minutes
- Submit finished matches to the contract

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

- **CustomResultsOracle**: `0x816B6a402cC26F0D5B3b28794061C75BC673490f`
- **PredictionContract**: `0xfBa3E093ad88Ad56abd90956Bc383898bb85e0b2`
- **Network**: Celo Sepolia (Chain ID: 11142220)
- **Explorer**: [Celo Sepolia Blockscout](https://celo-sepolia.blockscout.com)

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

- ✅ Create matches with custom stakes
- ✅ Join existing matches
- ✅ Real-time match status updates
- ✅ Automatic result submission via oracle
- ✅ Match settlement and prize distribution
- ✅ Transaction explorer links
- ✅ Match history tracking
- ✅ Leaderboard (mock data for demo)

## 🔐 Security Notes

- Never commit `.env` files (already in `.gitignore`)
- Keep private keys secure
- Use different keys for different environments
- Oracle wallet must be authorized in CustomResultsOracle contract

## 📚 Documentation

- **Backend**: See `backend/README.md` for oracle service setup
- **Contracts**: See `contracts/README.md` for contract details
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

