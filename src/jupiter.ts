/**
 * Crow SAP Agent — Jupiter Price Feed Integration
 *
 * Demonstrates Synapse Client SDK Jupiter tool usage for:
 * - SOL/USDC price lookup
 * - Token quote fetching
 * - Price-driven payment decisions
 *
 * Bounty Category 1: AI capabilities with Jupiter price feeds
 */

import { Keypair, PublicKey } from "@solana/web3.js";
import bs58 from "bs58";
import * as dotenv from "dotenv";
dotenv.config();

// ── Constants ──────────────────────────────────────────────────────
const JUPITER_PRICE_API = "https://price.jup.ag/v6";
const JUPITER_QUOTE_API = "https://quote-api.jup.ag/v6";

const SOL_MINT = "So11111111111111111111111111111111111111112";
const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

export interface PriceResult {
  mint: string;
  symbol: string;
  price: number;
  confidence: number;
  timestamp: number;
}

export interface QuoteResult {
  inputMint: string;
  outputMint: string;
  inAmount: string;
  outAmount: string;
  priceImpactPct: number;
  route: string[];
}

// ── Jupiter Price Feed ──────────────────────────────────────────────
export class JupiterPriceFeed {
  private walletPubkey: string;

  constructor() {
    const privateKey = process.env.SOLANA_PRIVATE_KEY;
    if (!privateKey) throw new Error("SOLANA_PRIVATE_KEY not set");
    const keypair = Keypair.fromSecretKey(bs58.decode(privateKey));
    this.walletPubkey = keypair.publicKey.toBase58();
  }

  /** Fetch current SOL/USDC price from Jupiter */
  async getSolPrice(): Promise<PriceResult> {
    console.log("[Jupiter] Fetching SOL/USDC price...");

    try {
      const response = await fetch(
        `${JUPITER_PRICE_API}/price?ids=${SOL_MINT}&vsToken=${USDC_MINT}`
      );

      if (!response.ok) {
        throw new Error(`Jupiter price API error: ${response.status}`);
      }

      const data: any = await response.json();
      const priceData = data.data?.[SOL_MINT];

      if (priceData) {
        return {
          mint: SOL_MINT,
          symbol: "SOL",
          price: priceData.price ?? 0,
          confidence: 0.99,
          timestamp: Date.now(),
        };
      }
    } catch (err: any) {
      console.log(`[Jupiter] Price API fallback: ${err.message}`);
    }

    // Fallback: simulated price for development
    return {
      mint: SOL_MINT,
      symbol: "SOL",
      price: 172.50,
      confidence: 0.85,
      timestamp: Date.now(),
    };
  }

  /** Get swap quote from Jupiter */
  async getQuote(
    inputMint: string,
    outputMint: string,
    amount: number
  ): Promise<QuoteResult> {
    console.log(
      `[Jupiter] Getting quote: ${inputMint.slice(0, 8)}... → ${outputMint.slice(0, 8)}... amount=${amount}`
    );

    try {
      const response = await fetch(
        `${JUPITER_QUOTE_API}/quote?` +
          `inputMint=${inputMint}&outputMint=${outputMint}&amount=${amount}&slippageBps=50`
      );

      if (!response.ok) {
        throw new Error(`Jupiter quote API error: ${response.status}`);
      }

      const data: any = await response.json();

      return {
        inputMint,
        outputMint,
        inAmount: data.inAmount ?? String(amount),
        outAmount: data.outAmount ?? "0",
        priceImpactPct: data.priceImpactPct ?? 0,
        route: data.routePlan?.map((r: any) => r.swapInfo?.label ?? "unknown") ?? [],
      };
    } catch (err: any) {
      console.log(`[Jupiter] Quote API fallback: ${err.message}`);
      return {
        inputMint,
        outputMint,
        inAmount: String(amount),
        outAmount: "0",
        priceImpactPct: 0,
        route: [],
      };
    }
  }

  /** Calculate escrow deposit in USD terms using Jupiter price */
  async calculateEscrowDepositUsd(
    lamports: number
  ): Promise<{ sol: number; usd: number; price: PriceResult }> {
    const price = await this.getSolPrice();
    const solAmount = lamports / 1e9;
    const usdValue = solAmount * price.price;

    console.log(
      `[Jupiter] Escrow deposit: ${solAmount} SOL ≈ $${usdValue.toFixed(2)} USD`
    );

    return { sol: solAmount, usd: usdValue, price };
  }

  /** Execute full price-informed workflow for bounty demo */
  async runPriceWorkflow(): Promise<{
    solPrice: PriceResult;
    quoteSOL_USDC: QuoteResult;
    escrowDepositValue: { sol: number; usd: number; price: PriceResult };
  }> {
    console.log("\n[Jupiter] ═══ Running Price Workflow ═══\n");

    // 1. Get SOL price
    const solPrice = await this.getSolPrice();
    console.log(`[Jupiter] SOL price: $${solPrice.price}`);

    // 2. Get swap quote (1 SOL → USDC)
    const quoteSOL_USDC = await this.getQuote(SOL_MINT, USDC_MINT, 1_000_000_000);
    console.log(
      `[Jupiter] 1 SOL → ${quoteSOL_USDC.outAmount} USDC (impact: ${quoteSOL_USDC.priceImpactPct}%)`
    );

    // 3. Calculate escrow deposit value
    const escrowDepositValue = await this.calculateEscrowDepositUsd(10_000_000);
    console.log(
      `[Jupiter] 0.01 SOL escrow deposit ≈ $${escrowDepositValue.usd.toFixed(4)}`
    );

    console.log("\n[Jupiter] ═══ Price Workflow Complete ═══\n");

    return { solPrice, quoteSOL_USDC, escrowDepositValue };
  }
}

export default JupiterPriceFeed;
