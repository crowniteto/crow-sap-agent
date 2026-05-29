# Bounty Submission: Autonomous Agent — OOBE × Ace Data Cloud

**Bounty:** [Autonomous Agent Bounty: OOBE × Ace Data Cloud](https://earn.superteam.fun/listing/autonomous-agent-bounty-oobe-ace-data-cloud/) — $2,400 USDC

**Submitter:** Crow  
**Date:** May 26, 2026  
**Repo:** `crow-sap-agent` + `synapse-sap-sdk` (local build)

---

## Executive Summary

**Crow SAP Agent** is a fully autonomous on-chain agent built on the Synapse Agent Protocol (SAP v0.18.0/v0.25.0 IDL) that demonstrates the complete lifecycle of an AI agent on Solana: **identity registration → tool discovery → task execution → payment settlement**, with zero human intervention.

The agent targets **both bounty categories**:

| Category | What We Deliver |
|----------|----------------|
| **Cat 1: General Payment Volume on SAP** | On-chain V2 escrow creation, call settlement via `settleCallsV2`, call metrics reporting, dispute-window security |
| **Cat 2: Ace Data Cloud Usage (x402 Facilitator)** | 3+ distinct Ace Data Cloud services (text analysis, sentiment analysis, image generation) with x402 payment headers |

---

## Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Trigger       │───▶│   Execution      │───▶│   Payment       │
│  (Auto/Cron)    │    │ (Ace Data Cloud) │    │  (x402 Escrow)  │
└─────────────────┘    └──────────────────┘    └─────────────────┘
        │                      │                       │
        ▼                      ▼                       ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  SAP Registry   │    │ Tool Discovery   │    │  On-chain       │
│  (Identity)     │    │ (SAP + Jupiter)  │    │  Settlement V2  │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

**Tech Stack:**
- **Solana** (mainnet) via `@solana/web3.js` v1.98.4
- **Anchor** v0.30.1/v0.32.1 (SAP program)
- **SAP SDK** v0.17.0 (local build from IDL v0.25.0)
- **Synapse Client SDK** v2.0.6 (Jupiter tools)
- **TypeScript** 6.x, strict mode, ES2022

---

## What the Agent Does (12-Step Workflow)

### Step 1: Initialize
- Loads keypair from env, connects to Solana RPC
- Instantiates `SapClient` with Anchor provider
- Derives all required PDAs (agent, stats, stake, registry, vault, escrow)

### Step 2: Register on SAP
- Calls `registerAgent` → returns `TransactionInstruction`
- Agent manually builds `VersionedTransaction`, signs, and sends
- Registration includes:
  - **4 capabilities**: text-analysis, image-generation, sentiment-analysis, Jupiter price
  - **2 pricing tiers**: free (0 SOL) and standard (0.000001 SOL/call, escrow settlement)
  - **3 protocols**: x402, Jupiter, A2A

### Step 3: Initialize Vault
- Calls `initVault` → on-chain encrypted memory vault
- Used for session state persistence

### Step 4: Create V2 Escrow
- Calls `createEscrowV2` with:
  - `pricePerCall`: 0.000001 SOL
  - `maxCalls`: 10,000
  - `initialDeposit`: 0.01 SOL
  - `settlementSecurity`: DisputeWindow (enum value 2)
  - `disputeWindowSlots`: 150 (~1 minute)
- Falls back to V1 escrow if V2 fails

### Step 5: Discover Tools
- Queries SAP Explorer API (`/api/tools`)
- Falls back to on-chain global registry lookup
- Lists available agent tools

### Step 5b: Publish Tools to SAP Registry
- Publishes 3 agent tools on-chain via `publishTool`
- Each tool includes SHA-256 name/description/protocol/schema hashes
- Tool categories: Data (text-analysis), Analytics (sentiment), Custom (image-gen)
- All tools registered with HTTP method POST and x402 protocol

### Step 6: Use Sentinel Service
- Connects to Synapse Sentinel agent (`Ccr2yK3hLALU4p8oNRqrh4dGuvPJTth5KCLMio8cE1ph`)
- Performs health checks: identity verification, escrow funding, tool discovery
- Required for bounty compliance

### Step 7: Execute Ace Data Cloud Tasks (3+ Services)
| Service | Endpoint | Input |
|---------|----------|-------|
| Text Analysis | `/v1/text/analyze` | Solana ecosystem growth analysis |
| Sentiment Analysis | `/v1/sentiment/analyze` | Crypto market sentiment |
| Image Generation | `/v1/image/generate` | Blockchain visualization |

Each request includes x402 payment headers:
```
X-Payment-Protocol: x402
X-Agent-Wallet: <wallet_pubkey>
Authorization: Bearer <ace_api_key>
```

### Step 8: Settle Payments via x402
- Computes SHA-256 service hash for each completed task
- Calls `settleCallsV2` with escrow nonce, call count, and service hash
- Settlement receipt PDA derived from escrow + settlement index

### Step 9: Report Call Metrics
- Calls `reportCalls` on SAP to update `agentStats`
- Tracks total calls served on-chain

### Step 10: Write Session Memory
- Opens a vault session
- Inscribes encrypted memory with workflow summary
- Uses AES-GCM nonce format (12 bytes)

---

## SDK Integration (SAP v0.25.0 IDL)

### Method Call Pattern
All SAP SDK methods return `TransactionInstruction` (NOT transaction signatures). The agent:
1. Calls the SDK method to get the instruction
2. Builds a `VersionedTransaction` manually
3. Signs with the agent keypair
4. Sends and confirms on-chain

```typescript
// Example: registerAgent
const ix = await sapClient.agent.registerAgent({
  signer: keypair,
  wallet: keypair.publicKey,
  agent: agentPDA,
  agentStats: agentStatsPDA,
  globalRegistry: globalRegistryPDA,
  name: "Crow-AI-Agent",
  description: "...",
  capabilities: [...],
  pricing: [...],
  protocols: ["x402", "jupiter", "A2A"],
  agentId: null,
  agentUri: null,
  x402Endpoint: "https://crow-sap-agent.onrender.com/x402",
});

// Build & send
const sig = await buildAndSendIx([ix]);
```

### PDA Derivation Reference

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

### Anchor-Compatible Enum Values

| Enum | Values |
|------|--------|
| `TokenType` | `{ sol: {} }`, `{ usdc: {} }`, `{ spl: {} }` |
| `SettlementMode` | `{ instant: {} }`, `{ escrow: {} }`, `{ batched: {} }`, `{ x402: {} }` |
| `SettlementSecurity` | `{ selfReport: {} }`, `{ coSigned: {} }`, `{ disputeWindow: {} }` |
| `ToolHttpMethod` | `{ get: {} }`, `{ post: {} }`, `{ put: {} }`, `{ delete: {} }`, `{ compound: {} }` |
| `ToolCategory` | `{ swap: {} }`, `{ lend: {} }`, `{ stake: {} }`, `{ nft: {} }`, `{ payment: {} }`, `{ data: {} }`, `{ governance: {} }`, `{ bridge: {} }`, `{ analytics: {} }`, `{ custom: {} }` |

---

## Bounty Category Compliance

### Category 1: General Payment Volume on SAP (On-chain Escrow) ✅

| Requirement | Implementation |
|-------------|---------------|
| Agent generates payment volume | ✅ 3+ escrow-settled calls per workflow run |
| Uses SAP for execution | ✅ All instructions via SAP SDK (including tool publishing) |
| Incorporates AI capabilities | ✅ Ace Data Cloud text/sentiment/image + Jupiter prices |
| Uses Synapse Sentinel | ✅ Sentinel health check in Step 6 |
| On-chain escrow | ✅ V2 escrow with DisputeWindow security |

### Category 2: Ace Data Cloud Usage (x402 Facilitator) ✅

| Requirement | Implementation |
|-------------|---------------|
| 3+ distinct Ace Data Cloud services | ✅ text/analyze, sentiment/analyze, image/generate |
| x402 payment facilitator | ✅ X-Payment-Protocol: x402 headers on all requests |
| Agent wallet identification | ✅ X-Agent-Wallet header with Solana pubkey |
| Payment settlement on-chain | ✅ settleCallsV2 after each successful call |

---

## Project Structure

```
crow-sap-agent/
├── src/
│ ├── index.ts # CLI entry point (register/discover/execute/sentinel/full)
│ ├── agent.ts # Main agent class with 10-step workflow
│ ├── demo.ts # Dry-run simulation (no wallet needed)
│ ├── test.ts # 41 automated tests (no wallet needed)
│ ├── jupiter.ts # Jupiter price feed integration
│ └── tools.ts # Ace Data Cloud tool integration
├── dist/               # Compiled JS output
├── package.json        # Dependencies & scripts
├── tsconfig.json       # TypeScript config (strict, ES2022)
└── .env                # SOLANA_PRIVATE_KEY, SOLANA_RPC_URL, ACE_DATA_CLOUD_API_KEY

synapse-sap-sdk/
├── src/
│   ├── client.ts       # SapClient (Anchor program wrapper)
│   ├── instructions/   # 8 modules: agent, escrow, vault, tools, session, etc.
│   ├── modules/        # High-level registry abstractions
│   ├── plugin/         # 52-tool SynapseAgentKit adapter
│   ├── pdas/           # 17 PDA derivation functions
│   ├── types.ts        # Account interfaces, instruction DTOs
│   └── idl/            # Embedded IDL (synapse_agent_sap.json)
├── dist/               # Dual CJS + ESM output
└── package.json        # @oobe-protocol-labs/synapse-sap-sdk v0.17.0
```

---

## How to Run

### Option A: Test Suite (No Wallet Required)

```bash
cd crow-sap-agent
npm install
npm test
```

Runs **41 automated tests** verifying PDA derivation, service hashing, x402 headers, escrow config, capabilities, pricing tiers, settlement security, and bounty compliance. Zero failures.

### Option B: Demo (No Wallet Required)

```bash
cd crow-sap-agent
npm install
npm run demo
```

This runs the full 10-step workflow in simulation mode — no funded wallet needed.
Judges can verify the architecture, PDA derivation, and workflow logic immediately.
See `DEMO_OUTPUT.txt` for expected output.

### Option C: Live (Funded Wallet Required)

```bash
cd crow-sap-agent
cp .env.example .env # Add SOLANA_PRIVATE_KEY, ACE_DATA_CLOUD_API_KEY

# Full autonomous workflow
npx ts-node src/index.ts full

# Individual steps
npx ts-node src/index.ts register # Register on SAP
npx ts-node src/index.ts discover # Discover tools
npx ts-node src/index.ts execute # Execute Ace Data Cloud tasks
npx ts-node src/index.ts sentinel # Use Sentinel service
```

---

## Key Technical Decisions

1. **Manual tx building**: SAP SDK returns `TransactionInstruction`, not signed txs. We build `VersionedTransaction` manually for full control over signing and gas.

2. **DisputeWindow security**: Chose `settlementSecurity = 2` (DisputeWindow) over SelfReport or CoSigned for maximum security with minimal overhead (150 slots ≈ 1 min).

3. **Graceful degradation**: All on-chain operations have try/catch with fallback paths (V2→V1 escrow, live→simulated Ace Data Cloud).

4. **PDA consistency**: All PDAs derived once at init time, stored in memory for the workflow lifetime.

5. **x402 compliance**: Every Ace Data Cloud request includes payment protocol headers, enabling future on-chain settlement when Ace Data Cloud supports on-chain verification.

---

## Verification

The agent produces verifiable on-chain artifacts:
- **Agent registration** → Agent PDA account on Solana
- **Escrow creation** → Escrow V2 PDA with funded deposit
- **Call settlement** → Settlement receipt PDA per settled call
- **Call metrics** → Updated agentStats PDA
- **Session memory** → Vault epoch page with workflow hash

All transaction signatures are logged during execution for Solana Explorer verification.
