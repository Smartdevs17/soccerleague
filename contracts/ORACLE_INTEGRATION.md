# Chainlink Functions Oracle Integration for Celo Sepolia Testnet

## Overview

This document describes the smart contract architecture for integrating **Chainlink Functions** on **Celo Sepolia Testnet** to fetch match result data from the FPL (Football Premier League) API and automatically settle prediction market matches.

## Architecture

### Contract Structure

```
┌─────────────────────────────────────────────────────────────┐
│                    MatchManager Contract                     │
│  (Existing contract handling match creation and joining)    │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ settleMatchWithResult()
                        │
┌───────────────────────▼─────────────────────────────────────┐
│          ResultsConsumerWithSettlement Contract              │
│  (Extends ResultsConsumer, integrates with MatchManager)     │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ requestMatchResult()
                        │
┌───────────────────────▼─────────────────────────────────────┐
│              ResultsConsumer Contract                       │
│  (Base contract for Chainlink Functions integration)        │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ Chainlink Functions Request
                        │
┌───────────────────────▼─────────────────────────────────────┐
│            Chainlink Functions Network                       │
│  (Decentralized Oracle Network executing JavaScript)         │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ HTTP Request
                        │
┌───────────────────────▼─────────────────────────────────────┐
│                    FPL API                                   │
│  (Football Premier League Data API)                          │
└─────────────────────────────────────────────────────────────┘
```

### Key Contracts

#### 1. `ResultsConsumer.sol`
Base consumer contract that:
- Initiates Chainlink Functions requests
- Handles responses and parses match result data
- Manages subscription configuration
- Tracks request state

**Key Features:**
- Request/response tracking
- Error handling for API failures
- Configurable gas limits and confirmations
- Owner-controlled configuration updates

#### 2. `ResultsConsumerWithSettlement.sol`
Extended consumer that:
- Automatically integrates with MatchManager
- Initiates settlement after receiving results
- Handles settlement failures gracefully
- Tracks pending settlements

**Key Features:**
- Automatic match settlement
- Match state validation
- Settlement failure handling
- Event emission for monitoring

#### 3. `IMatchManager.sol`
Interface for MatchManager contract integration:
- Defines required functions for settlement
- Provides type definitions
- Enables contract interaction

## Data Flow

### 1. Request Initiation

```solidity
// User or automated system calls:
resultsConsumer.requestAndSettleMatch(
    matchId,        // Internal match ID
    fixtureId,      // FPL API fixture ID (e.g., "12345")
    apiKey          // FPL API key (from encrypted secrets)
);
```

### 2. Chainlink Functions Execution

1. **JavaScript Source Code** (`functions-source.js`) is executed in Chainlink Functions runtime
2. **HTTP Request** is made to FPL API with fixture ID
3. **Response Parsing** extracts:
   - Home team score
   - Away team score
   - Match status (FT, HT, NS, etc.)
   - Timestamp

### 3. Response Handling

```solidity
// Chainlink Functions calls back:
fulfillRequest(
    requestId,      // Unique request identifier
    response,       // ABI-encoded match result data
    err            // Error bytes if request failed
);
```

### 4. Match Settlement

```solidity
// ResultsConsumerWithSettlement automatically calls:
matchManager.settleMatchWithResult(
    matchId,
    homeScore,
    awayScore,
    status
);
```

## Edge Case Handling

### 1. API Downtime

**Problem:** FPL API is temporarily unavailable or returns errors.

**Solution:**
- Chainlink Functions includes retry logic with exponential backoff
- JavaScript code validates response structure before returning
- Contract emits `RequestFailed` event with error details
- Failed requests can be retried manually or via automation

**Implementation:**
```javascript
// In functions-source.js
if (response.error) {
    throw new Error(`API Error: ${response.error}`);
}
```

```solidity
// In ResultsConsumer.sol
if (err.length > 0) {
    emit RequestFailed(requestId, request.matchId, err);
    return;
}
```

### 2. Malformed JSON

**Problem:** API returns invalid or unexpected JSON structure.

**Solution:**
- JavaScript code validates response structure before parsing
- Contract validates decoded data before processing
- Invalid responses are marked as `isValid: false`
- Events are emitted for monitoring and debugging

**Implementation:**
```javascript
// Validate response structure
if (!response.data || !response.data.match) {
    throw new Error('Invalid API response structure');
}
```

```solidity
// Validate decoded values
if (statusBytes.length == 0 || statusBytes.length > 10) {
    return MatchResult({..., isValid: false, ...});
}
```

### 3. Delayed Response

**Problem:** API response takes longer than expected.

**Solution:**
- Chainlink Functions has built-in timeout handling (10 seconds default)
- Request confirmations ensure network consensus
- Pending requests can be tracked via events
- Timeout events can trigger retry mechanisms

**Implementation:**
```javascript
// Set timeout in HTTP request
const response = await Functions.makeHttpRequest({
    url: url,
    timeout: 10000, // 10 second timeout
});
```

### 4. Match Not Finished

**Problem:** Match is still in progress or not started.

**Solution:**
- JavaScript code checks match status
- Contract validates status before settlement
- Non-finished matches return current state
- Settlement only occurs for finished matches (FT, FINISHED)

**Implementation:**
```javascript
// Check match status
if (status !== 'FT' && status !== 'FINISHED') {
    // Return current state but mark appropriately
    console.log(`Match not finished yet. Status: ${status}`);
}
```

### 5. Invalid Match ID

**Problem:** Fixture ID doesn't exist or is invalid.

**Solution:**
- JavaScript code validates API response
- Contract validates fixture ID before processing
- Invalid requests emit failure events
- Request tracking prevents duplicate processing

## Subscription Setup

### Chainlink Functions Subscription

Chainlink Functions uses a **subscription model** where you fund a subscription that pays for all requests from authorized consumer contracts.

### Setup Steps

#### 1. Create Subscription

1. Go to [Chainlink Functions App](https://functions.chain.link/)
2. Connect your wallet (must be on Celo Sepolia Testnet)
3. Navigate to "Subscriptions"
4. Click "Create Subscription"
5. Fund the subscription with LINK tokens

#### 2. Get Subscription ID

After creating the subscription, note the **Subscription ID** (uint64). This will be used in the contract configuration.

#### 3. Configure Consumer Contract

```solidity
// In ResultsConsumer contract:
resultsConsumer.setSubscriptionId(subscriptionId);
```

#### 4. Authorize Consumer

In the Chainlink Functions App:
1. Go to your subscription
2. Click "Add Consumer"
3. Enter your `ResultsConsumer` contract address
4. Authorize the contract

#### 5. Fund Subscription

Ensure the subscription has sufficient LINK tokens:
- Each request costs LINK based on:
  - Gas used for execution
  - DON node operator fees
  - Network fees

**Recommended:** Keep at least 5-10 LINK in subscription for testing.

### Celo Sepolia Testnet Configuration

#### Contract Addresses

**Note:** These addresses are examples. Verify current addresses from [Chainlink Docs](https://docs.chain.link/chainlink-functions/supported-networks).

- **Functions Router:** `0x...` (Check Chainlink docs for Celo Sepolia)
- **LINK Token:** `0x...` (Check Chainlink docs for Celo Sepolia)
- **DON ID:** `0x...` (Check Chainlink docs for Celo Sepolia)

#### Getting Testnet LINK

1. Use [Chainlink Faucet](https://faucets.chain.link/) for testnet LINK
2. Select "Celo Sepolia Testnet"
3. Request LINK tokens
4. Transfer to your subscription

## Deployment Steps

### 1. Install Dependencies

```bash
npm install @chainlink/contracts
```

### 2. Compile Contracts

```bash
npx hardhat compile
# or
forge build
```

### 3. Deploy ResultsConsumer

```javascript
// Deployment script
const router = "0x..."; // Chainlink Functions Router on Celo Sepolia
const donId = "0x...";   // DON ID for Celo Sepolia

const resultsConsumer = await ResultsConsumer.deploy(router, donId);
await resultsConsumer.deployed();
```

### 4. Deploy ResultsConsumerWithSettlement

```javascript
const matchManager = "0x..."; // Your MatchManager contract address

const resultsConsumerWithSettlement = await ResultsConsumerWithSettlement.deploy(
    router,
    donId,
    matchManager
);
await resultsConsumerWithSettlement.deployed();
```

### 5. Configure Contract

```javascript
// Set subscription ID
await resultsConsumerWithSettlement.setSubscriptionId(subscriptionId);

// Set callback gas limit (adjust based on needs)
await resultsConsumerWithSettlement.setCallbackGasLimit(300000);

// Set DON ID
await resultsConsumerWithSettlement.setDonId(donId);
```

### 6. Authorize Consumer

In Chainlink Functions App, authorize the deployed contract address.

## Usage Examples

### Request Match Result

```solidity
// Request match result for a specific match
bytes32 requestId = resultsConsumer.requestMatchResult(
    1,              // matchId
    "12345",        // fixtureId
    "your-api-key"  // apiKey (should use encrypted secrets)
);
```

### Request and Auto-Settle

```solidity
// Request result and automatically settle match
bytes32 requestId = resultsConsumerWithSettlement.requestAndSettleMatch(
    1,              // matchId
    "12345",        // fixtureId
    "your-api-key"  // apiKey
);
```

### Monitor Events

```javascript
// Listen for request events
resultsConsumer.on("RequestSent", (requestId, matchId, fixtureId, requester) => {
    console.log(`Request sent: ${requestId} for match ${matchId}`);
});

// Listen for fulfillment events
resultsConsumer.on("RequestFulfilled", (requestId, matchId, result) => {
    console.log(`Match ${matchId} result:`, result);
});

// Listen for failure events
resultsConsumer.on("RequestFailed", (requestId, matchId, error) => {
    console.error(`Request ${requestId} failed:`, error);
});
```

## Security Considerations

### 1. API Key Management

- **Never** hardcode API keys in contract source code
- Use Chainlink Functions **encrypted secrets** for API keys
- Rotate API keys regularly
- Monitor API usage for unauthorized access

### 2. Access Control

- Use `onlyOwner` modifiers for configuration changes
- Implement role-based access for settlement functions
- Restrict who can initiate requests if needed

### 3. Gas Limits

- Set appropriate callback gas limits
- Monitor gas usage to prevent out-of-gas errors
- Adjust limits based on contract complexity

### 4. Request Validation

- Validate match IDs before processing
- Check match status before settlement
- Prevent duplicate requests for same match

## Automation (Future Enhancement)

For periodic automatic settlement, integrate with **Chainlink Automation**:

1. Deploy an Automation-compatible contract
2. Register upkeep for completed matches
3. Automation triggers settlement requests automatically

See: [Chainlink Functions Automation Tutorial](https://docs.chain.link/chainlink-functions/tutorials/automate-functions-custom-logic)

## Testing

### Local Testing

1. Use Hardhat/Foundry for local contract testing
2. Mock Chainlink Functions responses
3. Test edge cases (API failures, malformed data, etc.)

### Testnet Testing

1. Deploy to Celo Sepolia Testnet
2. Fund subscription with testnet LINK
3. Test with real FPL API (use test API key)
4. Monitor events and gas usage
5. Test error scenarios

## Troubleshooting

### Common Issues

1. **"Insufficient subscription balance"**
   - Fund subscription with more LINK

2. **"Request timeout"**
   - Check API endpoint availability
   - Increase timeout in JavaScript code
   - Verify network connectivity

3. **"Invalid response format"**
   - Check API response structure
   - Verify JavaScript parsing logic
   - Review contract decoding logic

4. **"Settlement failed"**
   - Check match status in MatchManager
   - Verify match hasn't already been settled
   - Check MatchManager contract permissions

## References

- [Chainlink Functions Documentation](https://docs.chain.link/chainlink-functions/getting-started)
- [Chainlink Testnet Oracles](https://docs.chain.link/any-api/testnet-oracles)
- [Chainlink Functions Automation](https://docs.chain.link/chainlink-functions/tutorials/automate-functions-custom-logic)
- [Functions on Celo](https://dev.chain.link/changelog/functions-on-celo)
- [Celo Sepolia Testnet](https://docs.celo.org/tooling/testnets/celo-sepolia)

