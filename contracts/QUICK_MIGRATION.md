# ⚡ Quick Migration to Celo Alfajores

## One-Command Migration

Once Chainlink Functions is available on Celo Alfajores:

```bash
cd contracts
npm run migrate:alfajores
```

## Prerequisites Checklist

Before running migration, ensure:

- [ ] CELO balance in wallet (get from https://faucet.celo.org/alfajores)
- [ ] Chainlink Functions subscription created on Celo Alfajores
- [ ] Subscription funded with LINK
- [ ] `.env` file updated with Alfajores addresses (see below)

## Quick .env Setup

Add to `contracts/.env`:

```bash
# Celo Alfajores Chainlink Functions
CHAINLINK_FUNCTIONS_ROUTER_ALFAJORES=0x... # From Chainlink docs
CHAINLINK_FUNCTIONS_DON_ID_ALFAJORES=fun-celo-alfajores-1
CHAINLINK_SUBSCRIPTION_ID_ALFAJORES=YOUR_SUBSCRIPTION_ID
```

## Migration Steps

1. **Update .env** with Alfajores addresses
2. **Get CELO** from faucet
3. **Create subscription** on Celo Alfajores
4. **Run migration**: `npm run migrate:alfajores`
5. **Authorize contract** in Chainlink Functions App
6. **Test**: `npm run request:result:alfajores`

## All Alfajores Commands

| Command | Description |
|---------|-------------|
| `npm run migrate:alfajores` | Deploy contracts to Alfajores |
| `npm run set:subscription:alfajores` | Set subscription ID |
| `npm run request:result:alfajores` | Request match result |
| `npm run check:result:alfajores` | Check result status |

## Network Info

- **Chain ID**: 44787
- **RPC**: https://alfajores-forno.celo-testnet.org
- **Explorer**: https://alfajores.celoscan.io
- **Currency**: CELO

## Need Help?

See full guide: `MIGRATION_TO_ALFAJORES.md`

