# User Story: Two Users Betting on a Match

## Overview
This document describes the complete flow of two users placing bets on a football match and receiving rewards based on the match outcome.

## Actors
- **Alice** - First bettor (bets on HOME team win)
- **Bob** - Second bettor (bets on AWAY team win)
- **Oracle** - Chainlink Functions (fetches match results from FPL API)
- **System** - Smart contracts (ResultsConsumer & PredictionContract)

---

## Complete User Story Flow

### 📅 **Pre-Match: Setting Up the Bet**

#### Step 1: Match Information
- **Gameweek**: 5
- **Match ID**: 12 (Arsenal vs Chelsea)
- **Match Date**: Saturday, 2:00 PM

#### Step 2: Alice Places Her Bet
```
Alice's Action:
- Opens the betting app
- Selects Gameweek 5, Match 12 (Arsenal vs Chelsea)
- Chooses prediction: HOME WIN (Arsenal to win)
- Stakes: 1.0 ETH
- Clicks "Place Bet"

What Happens:
1. PredictionContract.placeBet(5, 12, HOME) is called
2. Alice sends 1.0 ETH to the contract
3. Bet is stored with:
   - betId: 0
   - bettor: Alice's address
   - gameweek: 5
   - matchId: 12
   - prediction: HOME
   - amount: 1.0 ETH
   - isSettled: false
4. Event emitted: BetPlaced(0, Alice, 5, 12, HOME, 1.0 ETH)
```

**Contract State After Step 2:**
- Total contract balance: 1.0 ETH
- Bets placed: 1
- Match status: Waiting for second bettor

#### Step 3: Bob Places His Bet
```
Bob's Action:
- Opens the betting app
- Sees Alice's bet on Match 12
- Chooses prediction: AWAY WIN (Chelsea to win)
- Stakes: 1.0 ETH
- Clicks "Place Bet"

What Happens:
1. PredictionContract.placeBet(5, 12, AWAY) is called
2. Bob sends 1.0 ETH to the contract
3. Bet is stored with:
   - betId: 1
   - bettor: Bob's address
   - gameweek: 5
   - matchId: 12
   - prediction: AWAY
   - amount: 1.0 ETH
   - isSettled: false
4. Event emitted: BetPlaced(1, Bob, 5, 12, AWAY, 1.0 ETH)
```

**Contract State After Step 3:**
- Total contract balance: 2.0 ETH
- Bets placed: 2
- Match status: Ready for settlement (after match ends)

---

### ⚽ **Match Day: The Game Happens**

#### Step 4: Match is Played
- **Real World**: Arsenal vs Chelsea plays
- **Final Score**: Arsenal 2 - 1 Chelsea
- **Result**: HOME WIN (Arsenal wins)

---

### 🔮 **Post-Match: Oracle Fetches Results**

#### Step 5: Request Match Result (Automated or Manual)
```
System Action:
- After match ends, someone (or automated system) calls:
  ResultsConsumer.requestResult(5, 12)

What Happens:
1. Access control check: Only authorized callers can request
2. Chainlink Functions request is created
3. JavaScript code executes:
   - Fetches from: https://fantasy.premierleague.com/api/fixtures/?event=5
   - Finds match with ID 12
   - Extracts: homeScore=2, awayScore=1, status="FT"
4. Request stored with requestId
5. Event emitted: ResultRequested(requestId, 5, 12)
```

#### Step 6: Oracle Fulfills Request
```
Chainlink Functions Action:
- Executes JavaScript code
- Fetches data from FPL API
- Returns: (homeScore: 2, awayScore: 1, status: "FT", timestamp: 1234567890)

What Happens:
1. Chainlink Functions calls: ResultsConsumer.fulfillRequest(requestId, response, "")
2. Response is parsed and validated
3. Outcome is stored:
   - gameOutcomes[5][12] = {
       homeScore: 2,
       awayScore: 1,
       status: "FT",
       timestamp: 1234567890,
       exists: true
     }
4. Event emitted: ResultFulfilled(requestId, 5, 12, 2, 1, "FT")
```

**Contract State After Step 6:**
- Match result is now available on-chain
- `resultsConsumer.hasOutcome(5, 12)` returns `true`
- `resultsConsumer.getOutcome(5, 12)` returns the match result

---

### 💰 **Settlement: Determining Winners and Distributing Rewards**

#### Step 7: Settle the Match
```
System Action:
- Someone (or automated system) calls:
  PredictionContract.settleMatch(5, 12)

What Happens:
1. Check if result exists: resultsConsumer.hasOutcome(5, 12) → true ✅
2. Check if already settled: settledMatches[5][12] → false ✅
3. Get outcome from ResultsConsumer:
   - homeScore: 2
   - awayScore: 1
   - status: "FT"
4. Determine match outcome:
   - homeScore (2) > awayScore (1) → HOME_WIN
5. Mark match as settled: settledMatches[5][12] = true
6. Process all bets for this match:
   
   For Bet 0 (Alice):
   - prediction: HOME
   - matchOutcome: HOME_WIN
   - isWinner: true ✅
   - bet.isWinner = true
   - bet.isSettled = true
   
   For Bet 1 (Bob):
   - prediction: AWAY
   - matchOutcome: HOME_WIN
   - isWinner: false ❌
   - bet.isWinner = false
   - bet.isSettled = true

7. Calculate rewards:
   - Winner pool: 1.0 ETH (Alice's bet)
   - Loser pool: 1.0 ETH (Bob's bet)
   - Total prize pool: 2.0 ETH
   - Alice's payout: 2.0 ETH (wins entire pool)
   - Bob's payout: 0 ETH (loses)

8. Distribute rewards:
   - Send 2.0 ETH to Alice ✅
   - Bob receives nothing ❌

9. Events emitted:
   - MatchSettled(5, 12, HOME_WIN, 1, 2.0 ETH)
   - BetSettled(0, Alice, true, 2.0 ETH)
   - BetSettled(1, Bob, false, 0)
```

**Contract State After Step 7:**
- Total contract balance: 0 ETH (all distributed)
- Match settled: true
- Alice's balance: +2.0 ETH (profit: +1.0 ETH)
- Bob's balance: -1.0 ETH (loss: -1.0 ETH)

---

## 📊 **Complete Flow Diagram**

```
┌─────────────────────────────────────────────────────────────┐
│                    PRE-MATCH PHASE                           │
└─────────────────────────────────────────────────────────────┘

Alice                    PredictionContract
  │                              │
  │── placeBet(5, 12, HOME) ───>│
  │     + 1.0 ETH               │ Store Bet #0
  │<─── BetPlaced Event ────────│
  │                              │
Bob                      │
  │── placeBet(5, 12, AWAY) ────>│
  │     + 1.0 ETH               │ Store Bet #1
  │<─── BetPlaced Event ────────│
  │                              │
  │                    Contract Balance: 2.0 ETH

┌─────────────────────────────────────────────────────────────┐
│                    MATCH DAY                                 │
└─────────────────────────────────────────────────────────────┘

Real World: Arsenal 2 - 1 Chelsea (HOME WIN)

┌─────────────────────────────────────────────────────────────┐
│                    ORACLE PHASE                              │
└─────────────────────────────────────────────────────────────┘

System                  ResultsConsumer         Chainlink Functions
  │                              │                      │
  │── requestResult(5, 12) ────>│                      │
  │                              │── Request ──────────>│
  │                              │                      │── FPL API ──>│
  │                              │                      │<── Response ─│
  │                              │<── Response ─────────│
  │                              │ Store Outcome        │
  │<── ResultFulfilled ───────────│                      │
  │                              │                      │

┌─────────────────────────────────────────────────────────────┐
│                    SETTLEMENT PHASE                          │
└─────────────────────────────────────────────────────────────┘

System                  PredictionContract      ResultsConsumer
  │                              │                      │
  │── settleMatch(5, 12) ──────>│                      │
  │                              │── hasOutcome(5,12) ─>│
  │                              │<── true ──────────────│
  │                              │── getOutcome(5,12) ─>│
  │                              │<── (2, 1, "FT") ─────│
  │                              │                      │
  │                              │ Determine Winners     │
  │                              │ Calculate Payouts     │
  │                              │                      │
  │                              │── 2.0 ETH ──────────>│
  │                              │   to Alice            │
  │                              │                      │
  │<── MatchSettled Event ───────│                      │
  │<── BetSettled(Alice, 2.0) ───│                      │
  │<── BetSettled(Bob, 0) ───────│                      │

┌─────────────────────────────────────────────────────────────┐
│                    FINAL STATE                                │
└─────────────────────────────────────────────────────────────┘

Alice: +2.0 ETH (profit: +1.0 ETH) ✅
Bob: -1.0 ETH (loss: -1.0 ETH) ❌
Contract: 0 ETH (all distributed)
```

---

## 💡 **Key Scenarios**

### Scenario 1: Alice Wins (HOME)
- **Alice bets**: HOME WIN, 1.0 ETH
- **Bob bets**: AWAY WIN, 1.0 ETH
- **Result**: Arsenal 2-1 Chelsea (HOME WIN)
- **Outcome**: Alice wins 2.0 ETH, Bob loses 1.0 ETH

### Scenario 2: Bob Wins (AWAY)
- **Alice bets**: HOME WIN, 1.0 ETH
- **Bob bets**: AWAY WIN, 1.0 ETH
- **Result**: Arsenal 0-2 Chelsea (AWAY WIN)
- **Outcome**: Bob wins 2.0 ETH, Alice loses 1.0 ETH

### Scenario 3: Draw
- **Alice bets**: HOME WIN, 1.0 ETH
- **Bob bets**: DRAW, 1.0 ETH
- **Charlie bets**: AWAY WIN, 1.0 ETH
- **Result**: Arsenal 1-1 Chelsea (DRAW)
- **Outcome**: 
  - Bob wins (DRAW prediction)
  - Prize pool: 3.0 ETH
  - Bob receives: 3.0 ETH
  - Alice & Charlie lose their bets

### Scenario 4: Multiple Winners (Same Prediction)
- **Alice bets**: HOME WIN, 1.0 ETH
- **Bob bets**: HOME WIN, 1.0 ETH
- **Charlie bets**: AWAY WIN, 2.0 ETH
- **Result**: Arsenal 2-0 Chelsea (HOME WIN)
- **Outcome**:
  - Winners: Alice & Bob (HOME prediction)
  - Loser pool: 2.0 ETH (Charlie's bet)
  - Winner pool: 2.0 ETH (Alice + Bob)
  - Total prize: 4.0 ETH
  - Alice receives: 2.0 ETH (50% of prize)
  - Bob receives: 2.0 ETH (50% of prize)
  - Charlie loses: 2.0 ETH

---

## 🔒 **Security & Validation**

### Access Control
- Only authorized contracts can request results
- Owner can add/remove authorized callers
- Only owner can configure subscription settings

### Validation Checks
- ✅ Cannot place bet with 0 ETH
- ✅ Cannot request result for invalid gameweek/matchId
- ✅ Cannot settle match before result is available
- ✅ Cannot settle match twice
- ✅ Match must be finished (status = "FT") to settle

### Error Handling
- ✅ Handles API downtime gracefully
- ✅ Validates malformed JSON responses
- ✅ Checks for missing data
- ✅ Prevents duplicate settlements

---

## 📝 **Summary**

**The Flow:**
1. **Two users place bets** on opposite outcomes (HOME vs AWAY)
2. **Match is played** in the real world
3. **Oracle fetches result** from FPL API via Chainlink Functions
4. **Result is stored** on-chain in ResultsConsumer
5. **Match is settled** in PredictionContract
6. **Winner receives** the entire prize pool (both bets)
7. **Loser receives** nothing

**Key Points:**
- ✅ Winner takes all (both bets go to the winner)
- ✅ Oracle ensures trustless, decentralized result fetching
- ✅ Automatic settlement once result is available
- ✅ Transparent and verifiable on-chain

This matches your idea perfectly: two users bet on a match, and the winner receives the reward! 🎉

