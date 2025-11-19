# 🎨 Frontend Integration Guide

## ✅ Contracts Deployed and Tested

Your contracts are live on **Ethereum Sepolia** and ready for frontend integration!

## 📋 Contract Addresses

### ResultsConsumer
```
0x527b4A46A721806e3b96D65bA1bC29A340A77913
```

**Purpose**: Fetches match results from FPL API via Chainlink Functions

**View on Etherscan**: https://sepolia.etherscan.io/address/0x527b4A46A721806e3b96D65bA1bC29A340A77913

### PredictionContract
```
0x448bF9Fe833AE50a70530F78aCE71bb80543C900
```

**Purpose**: Manages bets and settles matches based on oracle results

**View on Etherscan**: https://sepolia.etherscan.io/address/0x448bF9Fe833AE50a70530F78aCE71bb80543C900

## 🔧 Network Configuration

- **Network**: Ethereum Sepolia Testnet
- **Chain ID**: 11155111
- **RPC URL**: https://gateway.tenderly.co/public/sepolia (or use any working Sepolia RPC)
- **Currency**: ETH
- **Explorer**: https://sepolia.etherscan.io/

## 📦 Contract ABIs

Get the ABIs from:
- `contracts/artifacts/contracts/ResultsConsumer.sol/ResultsConsumer.json`
- `contracts/artifacts/contracts/PredictionContract.sol/PredictionContract.json`

Or use the TypeScript types from:
- `contracts/typechain-types/contracts/ResultsConsumer.ts`
- `contracts/typechain-types/contracts/PredictionContract.ts`

## 🚀 Frontend Integration Steps

### 1. Install Dependencies

```bash
npm install ethers@^6.13.0
# or
yarn add ethers@^6.13.0
```

### 2. Connect to Network

```typescript
import { ethers } from 'ethers'

// Connect to Ethereum Sepolia
const provider = new ethers.JsonRpcProvider('https://gateway.tenderly.co/public/sepolia')
// Or use MetaMask provider
const provider = new ethers.BrowserProvider(window.ethereum)
```

### 3. Initialize Contracts

```typescript
import ResultsConsumerABI from './abis/ResultsConsumer.json'
import PredictionContractABI from './abis/PredictionContract.json'

const RESULTS_CONSUMER_ADDRESS = '0x527b4A46A721806e3b96D65bA1bC29A340A77913'
const PREDICTION_CONTRACT_ADDRESS = '0x448bF9Fe833AE50a70530F78aCE71bb80543C900'

// Get signer from wallet
const signer = await provider.getSigner()

// Initialize contracts
const resultsConsumer = new ethers.Contract(
  RESULTS_CONSUMER_ADDRESS,
  ResultsConsumerABI.abi,
  signer
)

const predictionContract = new ethers.Contract(
  PREDICTION_CONTRACT_ADDRESS,
  PredictionContractABI.abi,
  signer
)
```

### 4. Request Match Result

```typescript
async function requestMatchResult(gameweek: number, matchId: number) {
  try {
    const tx = await resultsConsumer.requestResult(gameweek, matchId)
    console.log('Transaction:', tx.hash)
    
    const receipt = await tx.wait()
    console.log('Confirmed in block:', receipt.blockNumber)
    
    // Get request ID from event
    const event = receipt.logs.find(log => {
      try {
        const parsed = resultsConsumer.interface.parseLog(log)
        return parsed?.name === 'ResultRequested'
      } catch {
        return false
      }
    })
    
    if (event) {
      const parsed = resultsConsumer.interface.parseLog(event)
      return parsed.args[0] // requestId
    }
  } catch (error) {
    console.error('Error requesting result:', error)
    throw error
  }
}
```

### 5. Check Match Result

```typescript
async function checkMatchResult(gameweek: number, matchId: number) {
  const hasOutcome = await resultsConsumer.hasOutcome(gameweek, matchId)
  
  if (!hasOutcome) {
    return null
  }
  
  const outcome = await resultsConsumer.getOutcome(gameweek, matchId)
  
  return {
    homeScore: Number(outcome.homeScore),
    awayScore: Number(outcome.awayScore),
    status: outcome.status,
    timestamp: Number(outcome.timestamp),
    exists: outcome.exists
  }
}
```

### 6. Place a Bet

```typescript
// Note: Requires BLEAG token approval first
async function placeBet(
  gameweek: number,
  matchId: number,
  prediction: 0 | 1 | 2, // 0 = HOME_WIN, 1 = DRAW, 2 = AWAY_WIN
  amount: string // Amount in token units
) {
  try {
    // First, approve token spending (if using ERC20)
    // await bleagToken.approve(PREDICTION_CONTRACT_ADDRESS, amount)
    
    const tx = await predictionContract.placeBet(
      gameweek,
      matchId,
      prediction,
      amount
    )
    
    console.log('Bet transaction:', tx.hash)
    const receipt = await tx.wait()
    console.log('Bet confirmed!')
    
    return receipt
  } catch (error) {
    console.error('Error placing bet:', error)
    throw error
  }
}
```

### 7. Settle Match

```typescript
async function settleMatch(gameweek: number, matchId: number) {
  try {
    // Only owner can settle
    const tx = await predictionContract.settleMatch(gameweek, matchId)
    console.log('Settlement transaction:', tx.hash)
    
    const receipt = await tx.wait()
    console.log('Match settled!')
    
    // Get settlement details from event
    const event = receipt.logs.find(log => {
      try {
        const parsed = predictionContract.interface.parseLog(log)
        return parsed?.name === 'MatchSettled'
      } catch {
        return false
      }
    })
    
    if (event) {
      const parsed = predictionContract.interface.parseLog(event)
      return {
        gameweek: Number(parsed.args[0]),
        matchId: Number(parsed.args[1]),
        winners: parsed.args[2],
        totalPayout: parsed.args[3].toString()
      }
    }
  } catch (error) {
    console.error('Error settling match:', error)
    throw error
  }
}
```

### 8. Get Bet Details

```typescript
async function getBet(betId: number) {
  const bet = await predictionContract.getBet(betId)
  
  return {
    player: bet.player,
    amount: bet.amount.toString(),
    prediction: Number(bet.prediction), // 0, 1, or 2
    isWinner: bet.isWinner,
    isSettled: bet.isSettled
  }
}
```

## 📡 Listening to Events

### ResultRequested Event

```typescript
resultsConsumer.on('ResultRequested', (requestId, gameweek, matchId, requester, event) => {
  console.log('Result requested:', {
    requestId,
    gameweek: Number(gameweek),
    matchId: Number(matchId),
    requester
  })
})
```

### ResultFulfilled Event

```typescript
resultsConsumer.on('ResultFulfilled', (requestId, gameweek, matchId, outcome, event) => {
  console.log('Result fulfilled:', {
    requestId,
    gameweek: Number(gameweek),
    matchId: Number(matchId),
    homeScore: Number(outcome.homeScore),
    awayScore: Number(outcome.awayScore),
    status: outcome.status
  })
})
```

### BetPlaced Event

```typescript
predictionContract.on('BetPlaced', (gameweek, matchId, player, amount, prediction, event) => {
  console.log('Bet placed:', {
    gameweek: Number(gameweek),
    matchId: Number(matchId),
    player,
    amount: amount.toString(),
    prediction: Number(prediction)
  })
})
```

### MatchSettled Event

```typescript
predictionContract.on('MatchSettled', (gameweek, matchId, outcome, winners, totalPayout, event) => {
  console.log('Match settled:', {
    gameweek: Number(gameweek),
    matchId: Number(matchId),
    winners: winners.length,
    totalPayout: totalPayout.toString()
  })
})
```

## 🎯 Complete Integration Example

```typescript
import { ethers } from 'ethers'

class SoccerLeagueContract {
  private resultsConsumer: ethers.Contract
  private predictionContract: ethers.Contract
  private signer: ethers.Signer

  constructor(provider: ethers.Provider, signer: ethers.Signer) {
    this.signer = signer
    
    this.resultsConsumer = new ethers.Contract(
      '0x527b4A46A721806e3b96D65bA1bC29A340A77913',
      ResultsConsumerABI.abi,
      signer
    )
    
    this.predictionContract = new ethers.Contract(
      '0x448bF9Fe833AE50a70530F78aCE71bb80543C900',
      PredictionContractABI.abi,
      signer
    )
  }

  async requestResult(gameweek: number, matchId: number) {
    return await this.resultsConsumer.requestResult(gameweek, matchId)
  }

  async getResult(gameweek: number, matchId: number) {
    const hasOutcome = await this.resultsConsumer.hasOutcome(gameweek, matchId)
    if (!hasOutcome) return null
    
    return await this.resultsConsumer.getOutcome(gameweek, matchId)
  }

  async placeBet(gameweek: number, matchId: number, prediction: number, amount: string) {
    return await this.predictionContract.placeBet(gameweek, matchId, prediction, amount)
  }

  async settleMatch(gameweek: number, matchId: number) {
    return await this.predictionContract.settleMatch(gameweek, matchId)
  }
}
```

## ⚠️ Important Notes

1. **BLEAG Token**: The PredictionContract requires a BLEAG token address. Make sure to:
   - Deploy or use an existing BLEAG token
   - Update the PredictionContract constructor if needed
   - Users must approve token spending before placing bets

2. **Gas Costs**: 
   - Requesting results costs LINK from subscription
   - Placing bets costs ETH for gas
   - Settling matches costs ETH for gas

3. **Authorization**:
   - Only authorized callers or owner can request results
   - Only owner can settle matches
   - Anyone can place bets (if they have tokens)

4. **Network**: Make sure users connect to **Ethereum Sepolia** testnet

## 🔗 Useful Links

- **Etherscan**: https://sepolia.etherscan.io/
- **Chainlink Functions**: https://functions.chain.link/
- **Contract ABIs**: `contracts/artifacts/contracts/`
- **TypeScript Types**: `contracts/typechain-types/contracts/`

## ✅ Testing Checklist

Before going to production:

- [ ] Test bet placement
- [ ] Test result requesting
- [ ] Test result checking
- [ ] Test match settlement
- [ ] Test event listening
- [ ] Test error handling
- [ ] Test with multiple users
- [ ] Verify token approvals work
- [ ] Test on different wallets

