// hardhat.config.ts
import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

const config: HardhatUserConfig = {
  solidity: "0.8.24",
  networks: {
    sepolia: {
      type: "http",                    // ← 加上這一行
      url: "https://ethereum-sepolia-rpc.publicnode.com",
      accounts: ["0xa84e22fbe5419a861135792136d38e03111804831f98b8f70c9d37096bb2caa0"],     // ← 把你的 MetaMask 私鑰貼在這裡
    },
  },
};

export default config;