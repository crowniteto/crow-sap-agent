# Crow SAP Agent

**Autonomous on-chain agent built for the OOBE × Ace Data Cloud Bounty on Superteam Earn**

> 🏆 Bounty: [Autonomous Agent Bounty: OOBE × Ace Data Cloud](https://earn.superteam.fun/listing/autonomous-agent-bounty-oobe-ace-data-cloud/) — $2,400 USDC

## What It Does

Crow SAP Agent is a fully autonomous on-chain agent that:

1. **Registers on SAP** — Gets a verifiable identity on Solana via the Synapse Agent Protocol (SAP v0.18.0)
2. **Initializes vault** — Creates an on-chain encrypted memory vault for session data
3. **Creates escrow** — Sets up V2 escrow with DisputeWindow settlement security for x402 payments
4. **Discovers tools** — Queries the SAP tool registry for available capabilities
5. **Executes tasks** — Uses Ace Data Cloud AI services (text analysis, sentiment analysis, image generation)
6. **Settles payments** — Handles payments through x402 on-chain escrow workflows
7. **Runs end-to-end** — Complete workflow from trigger → execution → payment with no manual input

## Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  Trigger        │───▶│  Execution       │───▶│  Payment        │
│  (Auto/Cron)    │    │  (Ace Data Cloud)│    │  (x402 Escrow)  │
└─────────────────┘    └──────────────────┘    └─────────────────┘
        │                      │                       │
        ▼                      ▼                       ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  SAP Registry   │    │  Tool Discovery  │    │  On-chain       │
│  (Identity)     │    │  (SAP + Jupiter) │    │  Settlement V2  │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## SDK Integration Details

### SAP SDK (v0.18.0) Method Calls

All SAP SDK methods return `TransactionInstruction` objects (not transaction signatures).
The agent manually builds `VersionedTransaction`s, signs with the agent keypair, and sends them.

| Method | Args | Accounts |
|--------|------|----------|
| `registerAgent(ctx)` | name, description, capabilities, pricing, protocols, agentId, agentUri, x402Endpoint | wallet, agent, agentStats, globalRegistry |
| `createEscrowV2(ctx)` | escrowNonce, pricePerCall, maxCalls, initialDeposit, expiresAt, volumeCurve, tokenMint, tokenDecimals, settlementSecurity, disputeWindowSlots, coSigner, arbiter | depositor, agent, agentStake, agentStats, pricingMenu, escrow |
| `settleCallsV2(ctx)` | escrowNonce, callsToSettle, serviceHash | wallet, agent, agentStats, escrow, settlementReceipt |
| `initVault(ctx)` | vaultNonce | wallet, agent, vault, globalRegistry |
| `inscribeMemory(ctx)` | sequence, encryptedData, nonce, contentHash, totalFragments, fragmentIndex, compression, epochIndex | wallet, agent, vault, session, epochPage |
| `publishTool(ctx)` | toolName, toolNameHash, protocolHash, descriptionHash, inputSchemaHash, outputSchemaHash, httpMethod, category, paramsCount, requiredParams, isCompound | wallet, agent, tool, globalRegistry |

### Anchor-Compatible Enum Values

| Enum | Values |
|------|--------|
| `TokenType` | `{ sol: {} }`, `{ usdc: {} }`, `{ spl: {} }` |
| `SettlementMode` | `{ instant: {} }`, `{ escrow: {} }`, `{ batched: {} }`, `{ x402: {} }` |
| `SettlementSecurity` | `{ selfReport: {} }`, `{ coSigned: {} }`, `{ disputeWindow: {} }` |
| `ToolHttpMethod` | `{ get: {} }`, `{ post: {} }`, `{ put: {} }`, `{ delete: {} }`, `{ compound: {} }` |
| `ToolCategory` | `{ swap: {} }`, `{ lend: {} }`, `{ stake: {} }`, `{ nft: {} }`, `{ payment: {} }`, `{ data: {} }`, `{ governance: {} }`, `{ bridge: {} }`, `{ analytics: {} }`, `{ custom: {} }` |

### PDA Derivation

| Account | Seeds |
|---------|-------|
| Agent | `sap_agent` + wallet |
| AgentStats | `sap_stats` + wallet |
| AgentStake | `sap_stake` + wallet |
| GlobalRegistry | `sap_global` |
| Vault | `sap_vault` + agent |
| EscrowV2 | `sap_escrow_v2` + agent + nonce (u32 LE) |
| Tool | `sap_tool` + agent + toolName |
| Session | `sap_session` + vault + sessionHash |
| EpochPage | `sap_epoch` + vault + epochIndex |

## Bounty Categories

### Category 1: General Payment Volume on SAP (On-chain Escrow)
- Agent generates payment volume through SAP escrow transactions
- Uses Synapse RPC for execution
- Incorporates AI capabilities (Jupiter price feeds, Ace Data Cloud)
- Uses Synapse Sentinel agent service

### Category 2: Ace Data Cloud Usage (x402 Facilitator)
- Consumes Ace Data Cloud services via SAP
- Uses x402 with AceDataCloud payment facilitator
- 3+ distinct Ace Data Cloud services (text analysis, sentiment, image generation)

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Identity | Synapse Agent Protocol (SAP) SDK v0.18.0 |
| Execution | Ace Data Cloud APIs + Jupiter |
| Payments | x402 protocol (On-chain Escrow V2 + AceDataCloud facilitator) |
| Settlement | DisputeWindow security (150 slots ≈ 1 min) |
| RPC | Synapse RPC (free tier) |
| Blockchain | Solana Mainnet |
| Security | Synapse Sentinel |
| Memory | SAP Vault (encrypted on-chain storage) |

## Setup

```bash
# Clone
git clone https://github.com/YOUR_USERNAME/crow-sap-agent.git
cd crow-sap-agent

# Install
npm install

# Configure
cp .env.example .env
# Edit .env with your Solana wallet private key and Ace Data Cloud API key

# Register on Ace Data Cloud (free credits on signup)
# Visit: https://platform.acedata.cloud
```

## Usage

```bash
# Run full autonomous workflow
npx ts-node src/index.ts

# Register agent on SAP only
npx ts-node src/index.ts register

# Discover available tools
npx ts-node src/index.ts discover

# Execute tasks using Ace Data Cloud
npx ts-node src/index.ts execute

# Use Sentinel service
npx ts-node src/index.ts sentinel
```

## Key Resources

- [OOBE Protocol](https://www.oobeprotocol.ai/)
- [Synapse Gateway](https://synapse.oobeprotocol.ai/)
- [SAP Explorer](https://explorer.oobeprotocol.ai/)
- [SAP Docs](https://explorer.oobeprotocol.ai/docs)
- [SAP SDK](https://github.com/OOBE-PROTOCOL/synapse-sap-sdk)
- [Synapse Client SDK](https://github.com/OOBE-PROTOCOL/synapse-client-sdk)
- [Ace Data Cloud Platform](https://platform.acedata.cloud)
- [Ace Data Cloud GitHub](https://github.com/AceDataCloud/Nexior)

## Agent Flow

```
 1. Initialize SAP Client (SapClient + AnchorProvider)
 2. Resolve PDAs (agent, stats, stake, vault, escrow, global)
 3. Register agent on SAP mainnet
 4. Initialize vault for encrypted memory storage
 5. Create V2 escrow for x402 payments (DisputeWindow security)
 6. Discover tools via SAP registry
 7. Use Synapse Sentinel service
 8. Execute AI tasks via Ace Data Cloud (3+ distinct services)
 9. Settle payments via x402 on-chain escrow V2
10. Report call metrics to SAP
11. Write session memory to vault
```

## License

MIT
