# 🚀 Migration Guide: Celo Alfajores Testnet

## Overview

This guide helps you migrate your contracts from Ethereum Sepolia to Celo Alfajores Testnet once Chainlink Functions is available on Celo Alfajores.

## Prerequisites

1. **CELO for Alfajores**: Get testnet CELO from [Celo Faucet](https://faucet.celo.org/alfajores)
2. **Chainlink Functions Subscription**: Create on Celo Alfajores at [Chainlink Functions App](https://functions.chain.link/)
3. **Chainlink Functions Addresses**: Get from [Chainlink Docs](https://docs.chain.link/chainlink-functions/supported-networks)

## Network Configuration

- **Network Name**: Celo Alfajores Testnet
- **Chain ID**: 44787
- **RPC URL**: https://alfajores-forno.celo-testnet.org
- **Currency**: CELO
- **Block Explorer**: https://alfajores.celoscan.io

## Step 1: Update .env File

Add these variables to your `contracts/.env` file:

```bash
# Celo Alfajores Chainlink Functions Configuration
CHAINLINK_FUNCTIONS_ROUTER_ALFAJORES=0x... # Get from Chainlink docs
CHAINLINK_FUNCTIONS_DON_ID_ALFAJORES=fun-celo-alfajores-1 # Or get from Chainlink docs
CHAINLINK_SUBSCRIPTION_ID_ALFAJORES=YOUR_SUBSCRIPTION_ID # Create on Alfajores
```

**Note**: If you don't set the `_ALFAJORES` versions, the script will fall back to the regular variables.

## Step 2: Get Chainlink Functions Addresses

Visit [Chainlink Functions Supported Networks](https://docs.chain.link/chainlink-functions/supported-networks) and find **Celo Alfajores**:

- **Functions Router Address**: Copy the router address
- **DON ID**: Copy the DON ID (usually `fun-celo-alfajores-1`)

## Step 3: Create Subscription on Celo Alfajores

1. Go to [Chainlink Functions App](https://functions.chain.link/)
2. **Switch to Celo Alfajores Testnet** (Chain ID: 44787)
3. Navigate to "Subscriptions"
4. Click "Create Subscription"
5. Fund with testnet LINK (get from [Chainlink Faucet](https://faucets.chain.link/))
6. Copy your **Subscription ID**

## Step 4: Deploy to Celo Alfajores

Run the migration script:

```bash
cd contracts
npm run migrate:alfajores
```

This will:
- ✅ Deploy ResultsConsumer to Celo Alfajores
- ✅ Deploy PredictionContract to Celo Alfajores
- ✅ Authorize PredictionContract to call ResultsConsumer
- ✅ Set subscription ID (if provided)
- ✅ Save addresses to .env file

## Step 5: Authorize Contract in Chainlink Functions

1. Go to [Chainlink Functions App](https://functions.chain.link/)
2. **Make sure you're on Celo Alfajores network**
3. Open your subscription
4. Click "Add Consumer"
5. Enter the `RESULTS_CONSUMER_ADDRESS_ALFAJORES` from your .env file
6. Click "Authorize"

## Step 6: Set Subscription ID (if not set during deployment)

```bash
npm run set:subscription:alfajores
```

## Step 7: Test the Deployment

### Request a Match Result

```bash
npm run request:result:alfajores
```

### Check Result Status

```bash
npm run check:result:alfajores
```

## Available Scripts for Celo Alfajores

- `npm run migrate:alfajores` - Deploy contracts to Celo Alfajores
- `npm run set:subscription:alfajores` - Set subscription ID in contract
- `npm run request:result:alfajores` - Request a match result
- `npm run check:result:alfajores` - Check if result is available

## Environment Variables

The migration script uses these environment variables (in order of priority):

1. `CHAINLINK_FUNCTIONS_ROUTER_ALFAJORES` (or `CHAINLINK_FUNCTIONS_ROUTER`)
2. `CHAINLINK_FUNCTIONS_DON_ID_ALFAJORES` (or `CHAINLINK_FUNCTIONS_DON_ID`)
3. `CHAINLINK_SUBSCRIPTION_ID_ALFAJORES` (or `CHAINLINK_SUBSCRIPTION_ID`)
4. `RESULTS_CONSUMER_ADDRESS_ALFAJORES` (for checking/requesting results)
5. `PREDICTION_CONTRACT_ADDRESS_ALFAJORES` (for checking/requesting results)

## Troubleshooting

### "RPC connection timeout"
- Try using alternative RPC: `https://rpc.ankr.com/celo_alfajores`
- Or: `https://celo-alfajores.infura.io/v3/YOUR_INFURA_KEY`

### "Subscription not found"
- Verify subscription ID is correct
- Make sure you're on Celo Alfajores network
- Check subscription exists in Chainlink Functions App

### "Contract not authorized"
- Go to Chainlink Functions App
- Add the contract address as a consumer
- Wait for confirmation

### "Insufficient LINK"
- Fund your subscription with testnet LINK
- Get LINK from: https://faucets.chain.link/

## Comparison: Ethereum Sepolia vs Celo Alfajores

| Feature | Ethereum Sepolia | Celo Alfajores |
|---------|-----------------|----------------|
| Chain ID | 11155111 | 44787 |
| Currency | ETH | CELO |
| Explorer | Etherscan | CeloScan |
| RPC | Multiple options | alfajores-forno.celo-testnet.org |
| Chainlink Functions | ✅ Supported | ⏳ When available |

## Next Steps After Migration

1. ✅ Contracts deployed on Celo Alfajores
2. ✅ Contract authorized in subscription
3. ✅ Test request/fulfill flow
4. 📝 Update frontend with new contract addresses
5. 🔗 Integrate with your application

## Support

- **Chainlink Functions Docs**: https://docs.chain.link/chainlink-functions
- **Celo Docs**: https://docs.celo.org/
- **Celo Faucet**: https://faucet.celo.org/alfajores
- **Chainlink Faucet**: https://faucets.chain.link/

