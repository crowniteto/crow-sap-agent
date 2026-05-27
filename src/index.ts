#!/usr/bin/env node
/**
 * Crow SAP Agent — CLI entry point
 *
 * Usage:
 * npx ts-node src/index.ts            # Run full workflow
 * npx ts-node src/index.ts register   # Register on SAP only
 * npx ts-node src/index.ts discover   # Discover tools only
 * npx ts-node src/index.ts execute    # Execute tasks only
 * npx ts-node src/index.ts sentinel   # Use Sentinel service only
 */

import CrowSapAgent from "./agent";

async function main() {
  const command = process.argv[2] || "full";
  const agent = new CrowSapAgent();
  await agent.init();

  switch (command) {
    case "register":
      await agent.registerOnSap();
      break;

    case "discover":
      await agent.discoverTools();
      break;

    case "execute": {
      const result1 = await agent.executeAceDataTask("text/analyze", {
        prompt: "Analyze Solana ecosystem growth trends",
      });
      const result2 = await agent.executeAceDataTask("sentiment/analyze", {
        prompt: "Crypto market sentiment analysis",
      });
      const result3 = await agent.executeAceDataTask("image/generate", {
        prompt: "Solana blockchain visualization",
      });
      console.log("Results:", [result1, result2, result3]);
      break;
    }

    case "sentinel": {
      const sentinelResult = await agent.useSentinelService();
      console.log("Sentinel result:", sentinelResult);
      break;
    }

    case "full":
    default:
      await agent.runAutonomousWorkflow([
        "text/analyze",
        "sentiment/analyze",
        "image/generate",
      ]);
      break;
  }
}

main().catch((err) => {
  console.error("[Crow] Fatal error:", err);
  process.exit(1);
});
