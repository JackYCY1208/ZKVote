// src/config/WalletConfig.ts
// src/config/WalletConfig.ts
import { createConfig, http } from 'wagmi';
import { sepolia } from 'viem/chains';

export const projectId = 'c695a81668bc242b438ee0b22fd02d44';

export const wagmiConfig = createConfig({
  chains: [sepolia],
  transports: {
    [sepolia.id]: http(),
  },
});