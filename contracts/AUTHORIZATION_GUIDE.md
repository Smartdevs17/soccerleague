# 🔐 Chainlink Functions Authorization Guide

## ⚠️ CRITICAL: Network Mismatch Issue

**The transaction is failing because you authorized on the WRONG network!**

- ❌ You authorized on: **Ethereum Sepolia** (as shown by your Etherscan link)
- ✅ Contract is on: **Celo Sepolia** (Chain ID: 11142220)

**These are DIFFERENT networks!** You must authorize on **Celo Sepolia**.

## ✅ How to Authorize

### Step 1: Go to Chainlink Functions App
Visit: **https://functions.chain.link/**

### Step 2: Connect Wallet & Switch Network
- **CRITICAL**: Connect your wallet to **Celo Sepolia Testnet**
- **NOT Ethereum Sepolia!**
- Chain ID should be: **11142220**
- Use the same wallet that created the subscription
- In MetaMask: Add network or switch to Celo Sepolia

### Step 3: Open Your Subscription
- Navigate to **"Subscriptions"** in the sidebar
- Find subscription ID: **5918**
- Click on it to open details

### Step 4: Add Consumer
1. Click **"Add Consumer"** or **"Manage Consumers"** button
2. Enter the ResultsConsumer address:
   ```
   0x6328794bac7D31B08ACCC913ec23caE23201A6a0
   ```
3. Click **"Authorize"** or **"Add"**
4. Confirm the transaction

### Step 5: Verify Authorization
After authorization, wait a few seconds, then verify:

```bash
cd contracts
npm run test:live
```

Check the output - it should show:
```
Is PredictionContract authorized? true
```

## 📋 Your Contract Details

- **ResultsConsumer Address**: `0x6328794bac7D31B08ACCC913ec23caE23201A6a0`
- **Subscription ID**: `5918`
- **Network**: Celo Sepolia (Chain ID: 11142220)

## 🔗 Quick Links

- **Chainlink Functions App**: https://functions.chain.link/
- **CeloScan - ResultsConsumer**: https://alfajores.celoscan.io/address/0x6328794bac7D31B08ACCC913ec23caE23201A6a0
- **CeloScan - PredictionContract**: https://alfajores.celoscan.io/address/0x09EA5cECd022d7Be02E8A1530994f690994D7EbC

## ✅ After Authorization

Once authorized, you can:

1. **Request a match result**:
   ```bash
   npm run request:result
   ```

2. **Test the full flow**:
   ```bash
   npm run test:flow
   ```

3. **Check live status**:
   ```bash
   npm run test:live
   ```

## 🐛 Troubleshooting

### "Transaction reverted"
- ✅ Make sure contract is authorized in Chainlink Functions App
- ✅ Check subscription has LINK balance
- ✅ Verify you're on Celo Sepolia network

### "Insufficient funds"
- Get testnet LINK from: https://faucets.chain.link/
- Transfer LINK to your subscription

### "Not authorized"
- Double-check the contract address is correct
- Make sure you authorized the right subscription
- Wait a few seconds after authorization

