import ResultsConsumerABI from '@/contracts/ResultsConsumer.abi.json'
import PredictionContractABI from '@/contracts/PredictionContract.abi.json'
import TokenABI from '@/contracts/token.json'
import { config } from './config'
import { NetworkType } from './wagmi'

// Contract addresses - Testnet (Celo Sepolia)
const TESTNET_CONTRACTS = {
	RESULTS_CONSUMER: (import.meta.env.VITE_RESULTS_CONSUMER_ADDRESS as `0x${string}`) || '0xe3c439b6e1e97ACBef706619137Dc82b3B72792D',
	PREDICTION_CONTRACT: (import.meta.env.VITE_PREDICTION_CONTRACT_ADDRESS as `0x${string}`) || '0x9e6b1aeFb0B84964532954166586B46C846fcb09',
	BLEAG_TOKEN: (config.contracts.bleagToken as `0x${string}`) || '0x1234567890123456789012345678901234567890',
} as const

// Contract addresses - Mainnet (Celo)
const MAINNET_CONTRACTS = {
	RESULTS_CONSUMER: (import.meta.env.VITE_RESULTS_CONSUMER_ADDRESS_MAINNET as `0x${string}`) || '0x0000000000000000000000000000000000000000',
	PREDICTION_CONTRACT: (import.meta.env.VITE_PREDICTION_CONTRACT_ADDRESS_MAINNET as `0x${string}`) || '0x0000000000000000000000000000000000000000',
	BLEAG_TOKEN: (config.contracts.bleagToken as `0x${string}`) || '0x1234567890123456789012345678901234567890',
} as const

// Get contracts based on network type
export const getContracts = (networkType: NetworkType = 'testnet') => {
	return networkType === 'mainnet' ? MAINNET_CONTRACTS : TESTNET_CONTRACTS
}

// Legacy export for backward compatibility (defaults to testnet)
export const CONTRACTS = TESTNET_CONTRACTS

// Contract ABIs
export const ABIS = {
	RESULTS_CONSUMER: ResultsConsumerABI,
	PREDICTION_CONTRACT: PredictionContractABI,
	BLEAG_TOKEN: TokenABI,
} as const

// Network configuration - use getNetworkInfo from wagmi.ts instead
// This is kept for backward compatibility
export const NETWORK = {
	name: 'Celo Sepolia',
	chainId: 11142220,
	rpcUrl: config.wallet.rpcUrl,
	explorer: 'https://sepolia.celoscan.io',
} as const

// Prediction types (matches contract enum)
export enum Prediction {
	HOME_WIN = 0,
	DRAW = 1,
	AWAY_WIN = 2,
}

// Match status (matches contract enum)
export enum MatchStatus {
	OPEN = 0,
	ACTIVE = 1,
	COMPLETED = 2,
}

// Outcome type from ResultsConsumer
export interface MatchOutcome {
	exists: boolean
	homeScore: bigint
	awayScore: bigint
	status: string
	timestamp: bigint
}

// Bet type from PredictionContract
export interface Bet {
	player: `0x${string}`
	amount: bigint
	prediction: Prediction
	isWinner: boolean
	isSettled: boolean
}

// Helper function to get prediction label
export const getPredictionLabel = (prediction: Prediction): string => {
	switch (prediction) {
		case Prediction.HOME_WIN:
			return 'Home Win'
		case Prediction.DRAW:
			return 'Draw'
		case Prediction.AWAY_WIN:
			return 'Away Win'
		default:
			return 'Unknown'
	}
}

// Helper function to get match status label
export const getMatchStatusLabel = (status: MatchStatus): string => {
	switch (status) {
		case MatchStatus.OPEN:
			return 'Open'
		case MatchStatus.ACTIVE:
			return 'Active'
		case MatchStatus.COMPLETED:
			return 'Completed'
		default:
			return 'Unknown'
	}
}

// Helper function to determine match outcome from scores
export const getMatchOutcome = (homeScore: bigint, awayScore: bigint): Prediction => {
	if (homeScore > awayScore) {
		return Prediction.HOME_WIN
	} else if (awayScore > homeScore) {
		return Prediction.AWAY_WIN
	} else {
		return Prediction.DRAW
	}
}

