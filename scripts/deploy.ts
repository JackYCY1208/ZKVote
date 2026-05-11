// scripts/deploy.ts
const hre = require("hardhat");

async function main() {
  console.log("🚀 正在部署支援 zk-Proof 的新 Voting 合約...");

  const Voting = await hre.ethers.getContractFactory("Voting");
  const voting = await Voting.deploy();

  await voting.waitForDeployment();

  const contractAddress = await voting.getAddress();

  console.log("✅ 部署成功！");
  console.log("📍 新合約地址：", contractAddress);
  console.log("\n請把這個地址複製到 VoteContext.tsx 中替換 CONTRACT_ADDRESS");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});