import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { sepolia } from 'wagmi/chains'
import { config } from './config'

// Configure wagmi with Ethereum Sepolia
export const wagmiConfig = getDefaultConfig({
	appName: config.app.name,
	projectId: config.wallet.projectId,
	chains: [sepolia],
	ssr: false, // If your dApp uses server-side rendering (SSR)
})

// Export chain configuration
export const supportedChains = [sepolia]

// Helper to check if connected to correct network
export const isCorrectNetwork = (chainId?: number): boolean => {
	return chainId === sepolia.id
}

// Network display info
export const networkInfo = {
	name: 'Ethereum Sepolia',
	chainId: sepolia.id,
	currency: 'ETH',
	explorer: 'https://sepolia.etherscan.io',
	rpcUrl: config.wallet.rpcUrl,
}

