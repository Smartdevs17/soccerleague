import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { defineChain } from 'viem'
import { config } from './config'

// Define Celo Sepolia chain (testnet)
// Note: Using generic "Testnet" name for display, but this is Celo Sepolia (chain ID: 11142220)
const celoSepolia = defineChain({
	id: 11142220,
	name: 'Testnet', // Changed from 'Celo Sepolia' to 'Testnet' for cleaner UI
	nativeCurrency: {
		decimals: 18,
		name: 'CELO',
		symbol: 'CELO',
	},
	rpcUrls: {
		default: {
			http: ['https://forno.celo-sepolia.celo-testnet.org'],
		},
	},
	blockExplorers: {
		default: {
			name: 'CeloScan',
			url: 'https://sepolia.celoscan.io',
		},
	},
	testnet: true,
})

// Define Celo Mainnet
// Note: Using generic "Mainnet" name for display, but this is Celo Mainnet (chain ID: 42220)
const celoMainnet = defineChain({
	id: 42220,
	name: 'Mainnet', // Changed from 'Celo' to 'Mainnet' for cleaner UI
	nativeCurrency: {
		decimals: 18,
		name: 'CELO',
		symbol: 'CELO',
	},
	rpcUrls: {
		default: {
			http: ['https://forno.celo.org'],
		},
	},
	blockExplorers: {
		default: {
			name: 'CeloScan',
			url: 'https://celoscan.io',
		},
	},
	testnet: false,
})

// Configure wagmi with both networks
export const wagmiConfig = getDefaultConfig({
	appName: config.app.name,
	projectId: config.wallet.projectId,
	chains: [celoSepolia, celoMainnet],
	ssr: false, // If your dApp uses server-side rendering (SSR)
})

// Export chain configuration
export const supportedChains = [celoSepolia, celoMainnet]

// Network type
export type NetworkType = 'testnet' | 'mainnet'

// Get network type from chain ID
export const getNetworkType = (chainId?: number): NetworkType => {
	if (chainId === celoMainnet.id) return 'mainnet'
	return 'testnet'
}

// Helper to check if connected to correct network
export const isCorrectNetwork = (chainId?: number, networkType: NetworkType = 'testnet'): boolean => {
	if (networkType === 'mainnet') {
		return chainId === celoMainnet.id
	}
	return chainId === celoSepolia.id
}

// Get chain by network type
export const getChain = (networkType: NetworkType) => {
	return networkType === 'mainnet' ? celoMainnet : celoSepolia
}

// Network display info
export const getNetworkInfo = (networkType: NetworkType = 'testnet') => {
	const chain = getChain(networkType)
	return {
		name: chain.name,
		chainId: chain.id,
		currency: 'CELO',
		explorer: chain.blockExplorers.default.url,
		rpcUrl: chain.rpcUrls.default.http[0],
		isTestnet: chain.testnet,
	}
}

