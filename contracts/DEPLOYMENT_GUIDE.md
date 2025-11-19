# Deployment Guide: Celo Sepolia Testnet

## Prerequisites

1. **Wallet with CELO**: Get testnet CELO from [Celo Faucet](https://faucet.celo.org/alfajores)
2. **Chainlink Functions Subscription**: Create at [Chainlink Functions App](https://functions.chain.link/)
3. **Chainlink Functions Addresses**: Get from [Chainlink Docs](https://docs.chain.link/chainlink-functions/supported-networks)

## Step 1: Get Chainlink Functions Addresses

Visit [Chainlink Functions Supported Networks](https://docs.chain.link/chainlink-functions/supported-networks) and find **Celo Sepolia**:

- **Functions Router Address**: Copy the router address
- **DON ID**: Copy the DON ID (it's a bytes32 value)

**Note**: If Chainlink Functions is not yet available on Celo Sepolia, you may need to:
- Use a different testnet (like Sepolia)
- Or wait for Chainlink Functions support on Celo

## Step 2: Create Chainlink Functions Subscription

1. Go to [Chainlink Functions App](https://functions.chain.link/)
2. Connect your wallet (switch to Celo Sepolia network)
3. Navigate to "Subscriptions"
4. Click "Create Subscription"
5. Fund with testnet LINK (get from [Chainlink Faucet](https://faucets.chain.link/))
6. Copy your **Subscription ID** (it's a number)

## Step 3: Configure .env File

Edit `contracts/.env` file:

```bash
# Celo Sepolia Testnet
CELO_SEPOLIA_RPC_URL=https://alfajores-forno.celo-testnet.org
PRIVATE_KEY=your_private_key_without_0x

# Chainlink Functions (REQUIRED - get from Chainlink docs)
CHAINLINK_FUNCTIONS_ROUTER=0x... # Replace with actual router address
CHAINLINK_FUNCTIONS_DON_ID=0x... # Replace with actual DON ID
CHAINLINK_SUBSCRIPTION_ID=123    # Replace with your subscription ID

# Contract addresses (will be auto-filled after deployment)
RESULTS_CONSUMER_ADDRESS=
PREDICTION_CONTRACT_ADDRESS=
```

## Step 4: Deploy Contracts

```bash
cd contracts
npm run deploy:celo-sepolia
```

This will:
- Deploy ResultsConsumer
- Deploy PredictionContract
- Authorize PredictionContract to call ResultsConsumer
- Save addresses to .env file automatically

## Step 5: Authorize Contract in Chainlink Functions

1. Go back to [Chainlink Functions App](https://functions.chain.link/)
2. Open your subscription
3. Click "Add Consumer"
4. Enter the `RESULTS_CONSUMER_ADDRESS` from your .env file
5. Authorize the contract

## Step 6: Test Live Contracts

```bash
npm run test:live
```

This will test:
- Contract configuration
- Account balances
- Bet placement (if you have enough CELO)
- Outcome checking
- Request functionality

## Troubleshooting

### "Insufficient funds"
- Get more CELO from [Celo Faucet](https://faucet.celo.org/alfajores)

### "Missing Chainlink Functions addresses"
- Check [Chainlink Docs](https://docs.chain.link/chainlink-functions/supported-networks)
- Ensure you're using the correct network (Celo Sepolia)

### "Subscription not found"
- Verify your subscription ID in Chainlink Functions App
- Ensure subscription is funded with LINK

### "Contract not authorized"
- Go to Chainlink Functions App
- Add the ResultsConsumer address as a consumer
- Wait for confirmation

## Next Steps

After successful deployment and testing:

1. ✅ Contracts are deployed and tested
2. ✅ Ready for frontend integration
3. 📝 Update frontend with contract addresses from .env
4. 🔗 Connect frontend to deployed contracts

