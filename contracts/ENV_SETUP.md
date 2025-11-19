# Environment Variables Setup Guide

## Quick Setup

1. Copy the example file:
```bash
cp .env.example .env
```

2. Edit `.env` and fill in the following values:

## Required Variables

### 1. Celo Sepolia Testnet Configuration

```bash
CELO_SEPOLIA_RPC_URL=https://alfajores-forno.celo-testnet.org
PRIVATE_KEY=your_private_key_here_without_0x_prefix
```

**How to get:**
- **RPC URL**: Use the default or get from [Celo Docs](https://docs.celo.org/tooling/testnets/celo-sepolia)
- **PRIVATE_KEY**: Export from your MetaMask or wallet (remove the `0x` prefix)

### 2. Chainlink Functions Configuration

```bash
CHAINLINK_FUNCTIONS_ROUTER=0x...
CHAINLINK_FUNCTIONS_DON_ID=0x...
CHAINLINK_SUBSCRIPTION_ID=0
```

**How to get:**
1. Visit [Chainlink Functions Docs](https://docs.chain.link/chainlink-functions/supported-networks)
2. Find Celo Sepolia network section
3. Copy the **Router** address → `CHAINLINK_FUNCTIONS_ROUTER`
4. Copy the **DON ID** → `CHAINLINK_FUNCTIONS_DON_ID`
5. Create subscription at [Chainlink Functions App](https://functions.chain.link/)
   - Connect wallet (Celo Sepolia network)
   - Create new subscription
   - Fund with testnet LINK
   - Copy Subscription ID → `CHAINLINK_SUBSCRIPTION_ID`

### 3. Match Manager Contract (Optional)

```bash
MATCH_MANAGER_ADDRESS=0x...
```

**Only needed if:**
- You're deploying `ResultsConsumerWithSettlement`
- You already have a deployed MatchManager contract
- Leave empty if not using

## Optional Variables

### Gas Reporter
```bash
REPORT_GAS=false
```
Set to `true` to see gas usage in tests.

### CeloScan API Key
```bash
CELOSCAN_API_KEY=your_api_key_here
```

**How to get:**
1. Visit [CeloScan](https://celoscan.io/myapikey)
2. Create account (if needed)
3. Generate API key
4. Copy to `.env`

**Note:** Only needed for contract verification, not required for deployment.

## Example .env File

```bash
# Celo Sepolia Testnet
CELO_SEPOLIA_RPC_URL=https://alfajores-forno.celo-testnet.org
PRIVATE_KEY=abc123def456...your_private_key_here

# Chainlink Functions
CHAINLINK_FUNCTIONS_ROUTER=0x6E2dc0F9DB014aE19888F539E59285D2Ea04244C
CHAINLINK_FUNCTIONS_DON_ID=0x66756e2d63656c6f2d7365706f6c69612d31000000000000000000000000
CHAINLINK_SUBSCRIPTION_ID=123

# Match Manager (optional)
MATCH_MANAGER_ADDRESS=0x...

# Optional
REPORT_GAS=false
CELOSCAN_API_KEY=
```

## Security Notes

⚠️ **IMPORTANT:**
- Never commit `.env` file to git (it's in `.gitignore`)
- Never share your private key
- Use a test wallet with minimal funds
- Rotate keys if accidentally exposed

## Verification

After setting up `.env`, verify it's working:

```bash
# Check if variables are loaded (should not show undefined)
npm run compile
```

If you see errors about missing environment variables, check your `.env` file.

## Troubleshooting

### "Missing required environment variables"
- Check that `.env` file exists in `contracts/` directory
- Verify all required variables are set
- Ensure no extra spaces or quotes around values

### "Invalid private key"
- Remove `0x` prefix if present
- Ensure key is 64 characters long
- Check for any extra whitespace

### "Network error"
- Verify RPC URL is correct
- Check internet connection
- Try alternative RPC endpoint

