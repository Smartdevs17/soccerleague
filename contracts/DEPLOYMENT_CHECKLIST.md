# Deployment Checklist

## ✅ Pre-Deployment Checklist

Before deploying, ensure you have:

- [ ] **Wallet with CELO**: Get from [Celo Faucet](https://faucet.celo.org/alfajores)
- [ ] **Private Key**: Exported from your wallet (without 0x prefix)
- [ ] **Chainlink Functions Router**: From [Chainlink Docs](https://docs.chain.link/chainlink-functions/supported-networks)
- [ ] **Chainlink Functions DON ID**: From [Chainlink Docs](https://docs.chain.link/chainlink-functions/supported-networks)
- [ ] **Chainlink Subscription**: Created at [Chainlink Functions App](https://functions.chain.link/)
- [ ] **Subscription ID**: Copied from Chainlink Functions App
- [ ] **.env file configured**: All values set in `contracts/.env`

## 🚀 Deployment Steps

### 1. Verify .env Configuration

Check that your `contracts/.env` file has:

```bash
PRIVATE_KEY=your_key_here
CHAINLINK_FUNCTIONS_ROUTER=0x...
CHAINLINK_FUNCTIONS_DON_ID=0x...
CHAINLINK_SUBSCRIPTION_ID=123
```

### 2. Deploy Contracts

```bash
cd contracts
npm run deploy:celo-sepolia
```

**Expected Output:**
```
✅ ResultsConsumer deployed to: 0x...
✅ PredictionContract deployed to: 0x...
✅ PredictionContract authorized
✅ Addresses saved to .env
```

### 3. Authorize Contract in Chainlink Functions

1. Go to [Chainlink Functions App](https://functions.chain.link/)
2. Open your subscription
3. Click "Add Consumer"
4. Enter `RESULTS_CONSUMER_ADDRESS` from .env
5. Click "Authorize"

### 4. Test Live Contracts

```bash
npm run test:live
```

**Expected Output:**
```
✅ Configuration check complete
✅ Balance check complete
✅ Bet placement complete (if you have CELO)
✅ Outcome check complete
```

## 📋 Post-Deployment Checklist

After deployment:

- [ ] Contracts deployed successfully
- [ ] Addresses saved to .env
- [ ] Contract authorized in Chainlink Functions
- [ ] Test script runs successfully
- [ ] Ready for frontend integration

## 🔗 Useful Links

- **Celo Faucet**: https://faucet.celo.org/alfajores
- **Chainlink Functions App**: https://functions.chain.link/
- **Chainlink Faucet**: https://faucets.chain.link/
- **CeloScan**: https://alfajores.celoscan.io/
- **Chainlink Docs**: https://docs.chain.link/chainlink-functions/supported-networks

