# Quick Start Guide: Chainlink Functions Oracle Integration

## Prerequisites

- Node.js and npm/yarn installed
- Hardhat or Foundry for contract compilation
- Wallet with Celo Sepolia testnet ETH
- Chainlink Functions subscription (see setup below)
- FPL API key (from [API-Football](https://www.api-football.com/))

## Step 1: Install Dependencies

```bash
cd contract
npm install @chainlink/contracts
# or
yarn add @chainlink/contracts
```

## Step 2: Get Celo Sepolia Testnet Addresses

Visit [Chainlink Functions Docs](https://docs.chain.link/chainlink-functions/supported-networks) to get:
- Functions Router address
- LINK token address
- DON ID

## Step 3: Create Chainlink Functions Subscription

1. Go to [Chainlink Functions App](https://functions.chain.link/)
2. Connect wallet (Celo Sepolia network)
3. Create new subscription
4. Fund with testnet LINK (get from [faucet](https://faucets.chain.link/))
5. Note your **Subscription ID**

## Step 4: Deploy Contracts

### Deploy ResultsConsumer

```javascript
// deploy.js
const router = "0x..."; // Celo Sepolia Functions Router
const donId = "0x...";   // Celo Sepolia DON ID

const ResultsConsumer = await ethers.getContractFactory("ResultsConsumer");
const resultsConsumer = await ResultsConsumer.deploy(router, donId);
await resultsConsumer.deployed();

console.log("ResultsConsumer deployed to:", resultsConsumer.address);
```

### Deploy ResultsConsumerWithSettlement

```javascript
const matchManager = "0x..."; // Your MatchManager address

const ResultsConsumerWithSettlement = await ethers.getContractFactory(
    "ResultsConsumerWithSettlement"
);
const consumer = await ResultsConsumerWithSettlement.deploy(
    router,
    donId,
    matchManager
);
await consumer.deployed();

console.log("ResultsConsumerWithSettlement deployed to:", consumer.address);
```

## Step 5: Configure Contract

```javascript
// Set subscription ID
await consumer.setSubscriptionId(subscriptionId);

// Set callback gas limit (300000 is default, adjust as needed)
await consumer.setCallbackGasLimit(300000);

// Verify configuration
const config = await consumer.getConfiguration();
console.log("Configuration:", config);
```

## Step 6: Authorize Consumer

1. In Chainlink Functions App, go to your subscription
2. Click "Add Consumer"
3. Enter your contract address
4. Authorize

## Step 7: Update MatchManager (If Needed)

Add this function to your MatchManager contract:

```solidity
function settleMatchWithResult(
    uint256 matchId,
    uint8 homeScore,
    uint8 awayScore,
    string calldata status
) external {
    // Only allow ResultsConsumerWithSettlement to call
    require(
        msg.sender == resultsConsumerAddress,
        "Only oracle can settle"
    );
    
    // Determine result based on scores
    Match memory match = matches[matchId];
    MatchResult result;
    
    if (keccak256(bytes(status)) != keccak256(bytes("FT"))) {
        revert("Match not finished");
    }
    
    // Calculate winner based on predictions and scores
    if (homeScore > awayScore) {
        result = match.creatorPrediction == Prediction.HOME 
            ? MatchResult.CREATOR_WIN 
            : MatchResult.JOINER_WIN;
    } else if (awayScore > homeScore) {
        result = match.creatorPrediction == Prediction.AWAY 
            ? MatchResult.CREATOR_WIN 
            : MatchResult.JOINER_WIN;
    } else {
        result = MatchResult.DRAW;
    }
    
    // Settle the match
    settleMatch(matchId, result);
}
```

## Step 8: Test the Integration

```javascript
// Request match result
const matchId = 1;
const fixtureId = "12345"; // FPL API fixture ID
const apiKey = "your-api-key"; // Use encrypted secrets in production

const tx = await consumer.requestAndSettleMatch(matchId, fixtureId, apiKey);
const receipt = await tx.wait();

// Find RequestSent event
const event = receipt.events.find(e => e.event === "RequestSent");
console.log("Request ID:", event.args.requestId);

// Wait for fulfillment (usually 1-2 minutes)
// Monitor events for RequestFulfilled or RequestFailed
```

## Step 9: Monitor Events

```javascript
// Listen for events
consumer.on("RequestSent", (requestId, matchId, fixtureId, requester) => {
    console.log(`Request ${requestId} sent for match ${matchId}`);
});

consumer.on("RequestFulfilled", (requestId, matchId, result) => {
    console.log(`Match ${matchId} settled:`, {
        homeScore: result.homeScore,
        awayScore: result.awayScore,
        status: result.status
    });
});

consumer.on("RequestFailed", (requestId, matchId, error) => {
    console.error(`Request ${requestId} failed:`, error);
});
```

## Using Encrypted Secrets (Production)

For production, use Chainlink Functions encrypted secrets instead of passing API keys directly:

1. In Chainlink Functions App, go to "Secrets"
2. Upload your API key as an encrypted secret
3. Reference it in your JavaScript code:

```javascript
// In functions-source.js
const apiKey = secrets.apiKey; // Retrieved from encrypted secrets
```

Update contract to use secrets:

```solidity
// When building request, use encrypted secrets
req.addSecretsReference(encryptedSecretsReference);
```

## Troubleshooting

### "Insufficient subscription balance"
- Fund your subscription with more LINK tokens

### "Request timeout"
- Check FPL API status
- Verify fixture ID is correct
- Check network connectivity

### "Invalid response format"
- Verify API response structure
- Check JavaScript parsing logic
- Review contract decoding

### "Settlement failed"
- Check match status
- Verify match hasn't been settled
- Check MatchManager permissions

## Next Steps

- Set up Chainlink Automation for periodic settlement
- Implement retry logic for failed requests
- Add monitoring and alerting
- Optimize gas usage
- Add more validation and error handling

## Resources

- [Full Documentation](./ORACLE_INTEGRATION.md)
- [Chainlink Functions Docs](https://docs.chain.link/chainlink-functions/getting-started)
- [Celo Sepolia Testnet](https://docs.celo.org/tooling/testnets/celo-sepolia)

