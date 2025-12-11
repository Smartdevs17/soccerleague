import { ethers } from 'ethers'
import { logger } from '../utils/logger.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const resultsConsumerABIPath = path.join(__dirname, '../../abis/ResultsConsumer.abi.json')
const predictionContractABIPath = path.join(__dirname, '../../abis/PredictionContract.abi.json')
const resultsConsumerArtifact = JSON.parse(fs.readFileSync(resultsConsumerABIPath, 'utf8'))
const predictionContractArtifact = JSON.parse(fs.readFileSync(predictionContractABIPath, 'utf8'))
// Extract ABI from artifact (artifact has 'abi' field, or use directly if it's already an array)
const ResultsConsumerABI = Array.isArray(resultsConsumerArtifact) ? resultsConsumerArtifact : resultsConsumerArtifact.abi
const PredictionContractABI = Array.isArray(predictionContractArtifact) ? predictionContractArtifact : predictionContractArtifact.abi

let provider = null
let wallet = null
let resultsConsumerContract = null
let predictionContract = null
let currentNetworkType = null

// Get network type from environment or detect from RPC URL
function detectNetworkType() {
	// Check explicit network type setting
	if (process.env.NETWORK_TYPE) {
		return process.env.NETWORK_TYPE.toLowerCase() === 'mainnet' ? 'mainnet' : 'testnet'
	}

	// Auto-detect from RPC URL
	const rpcUrl = process.env.CELO_RPC_URL || process.env.CELO_SEPOLIA_RPC_URL || ''
	if (rpcUrl.includes('forno.celo.org') && !rpcUrl.includes('sepolia') && !rpcUrl.includes('alfajores')) {
		return 'mainnet'
	}
	return 'testnet'
}

export function initializeContract() {
	try {
		currentNetworkType = detectNetworkType()
		const networkType = currentNetworkType
		
		// Get RPC URL - prefer CELO_RPC_URL for mainnet, CELO_SEPOLIA_RPC_URL for testnet
		const rpcUrl = networkType === 'mainnet' 
			? (process.env.CELO_RPC_URL || 'https://forno.celo.org')
			: (process.env.CELO_SEPOLIA_RPC_URL || 'https://forno.celo-sepolia.celo-testnet.org')
		
		const privateKey = process.env.ORACLE_PRIVATE_KEY
		
		// Get contract addresses based on network type
		const resultsConsumerAddress = networkType === 'mainnet'
			? process.env.RESULTS_CONSUMER_ADDRESS_MAINNET
			: process.env.RESULTS_CONSUMER_ADDRESS
		
		const predictionContractAddress = networkType === 'mainnet'
			? process.env.PREDICTION_CONTRACT_ADDRESS_MAINNET
			: process.env.PREDICTION_CONTRACT_ADDRESS

		if (!rpcUrl || !privateKey || !resultsConsumerAddress || !predictionContractAddress) {
			const missingVars = []
			if (!rpcUrl) missingVars.push(networkType === 'mainnet' ? 'CELO_RPC_URL' : 'CELO_SEPOLIA_RPC_URL')
			if (!privateKey) missingVars.push('ORACLE_PRIVATE_KEY')
			if (!resultsConsumerAddress) missingVars.push(networkType === 'mainnet' ? 'RESULTS_CONSUMER_ADDRESS_MAINNET' : 'RESULTS_CONSUMER_ADDRESS')
			if (!predictionContractAddress) missingVars.push(networkType === 'mainnet' ? 'PREDICTION_CONTRACT_ADDRESS_MAINNET' : 'PREDICTION_CONTRACT_ADDRESS')
			
			throw new Error(`Missing required environment variables for ${networkType}: ${missingVars.join(', ')}`)
		}

		provider = new ethers.JsonRpcProvider(rpcUrl)
		wallet = new ethers.Wallet(privateKey, provider)
		resultsConsumerContract = new ethers.Contract(resultsConsumerAddress, ResultsConsumerABI, wallet)
		predictionContract = new ethers.Contract(predictionContractAddress, PredictionContractABI, wallet)

		logger.info(`Contract service initialized for ${networkType.toUpperCase()}`)
		logger.info(`Network: ${networkType === 'mainnet' ? 'Celo Mainnet' : 'Celo Sepolia'}`)
		logger.info(`RPC URL: ${rpcUrl}`)
		logger.info(`Oracle address: ${wallet.address}`)
		logger.info(`ResultsConsumer address: ${resultsConsumerAddress}`)
		logger.info(`PredictionContract address: ${predictionContractAddress}`)

		return { provider, wallet, resultsConsumerContract, predictionContract, networkType }
	} catch (error) {
		logger.error('Failed to initialize contract service:', error.message)
		throw error
	}
}

// Get current network type
export function getNetworkType() {
	return currentNetworkType || detectNetworkType()
}

export async function submitResult(gameweek, matchId, homeScore, awayScore, status) {
	try {
		if (!resultsConsumerContract) {
			initializeContract()
		}

		const hasOutcome = await resultsConsumerContract.hasOutcome(gameweek, matchId)
		if (hasOutcome) {
			logger.warn(`Result already exists for gameweek ${gameweek}, match ${matchId}`)
			return null
		}

		logger.info(`Submitting result: Gameweek ${gameweek}, Match ${matchId}, Score: ${homeScore}-${awayScore}, Status: ${status}`)

		// Use setResultFromBackend (authorized caller) or setResultManually (owner only)
		const tx = await resultsConsumerContract.setResultFromBackend(gameweek, matchId, homeScore, awayScore, status)

		logger.info(`Transaction submitted: ${tx.hash}`)
		logger.info('Waiting for confirmation...')

		const receipt = await tx.wait()

		logger.info(`Result submitted successfully! Tx: ${receipt.hash}, Block: ${receipt.blockNumber}`)

		return receipt.hash
	} catch (error) {
		logger.error(`Error submitting result for gameweek ${gameweek}, match ${matchId}:`, error.message)

		if (error.reason) {
			logger.error(`Reason: ${error.reason}`)
		}

		if (error.code === 'CALL_EXCEPTION') {
			logger.error('This might be an authorization issue. Check if oracle address is authorized.')
		}

		throw error
	}
}

export async function hasOutcome(gameweek, matchId) {
	try {
		if (!resultsConsumerContract) {
			initializeContract()
		}

		return await resultsConsumerContract.hasOutcome(gameweek, matchId)
	} catch (error) {
		logger.error(`Error checking outcome for gameweek ${gameweek}, match ${matchId}:`, error.message)
		throw error
	}
}

export async function getOutcome(gameweek, matchId) {
	try {
		if (!resultsConsumerContract) {
			initializeContract()
		}

		const outcome = await resultsConsumerContract.getOutcome(gameweek, matchId)
		return {
			homeScore: Number(outcome.homeScore),
			awayScore: Number(outcome.awayScore),
			status: outcome.status,
			timestamp: Number(outcome.timestamp),
			exists: outcome.exists,
		}
	} catch (error) {
		logger.error(`Error getting outcome for gameweek ${gameweek}, match ${matchId}:`, error.message)
		throw error
	}
}

export async function settleMatch(gameweek, matchId) {
	try {
		if (!predictionContract) {
			initializeContract()
		}

		// Check if match is already settled
		const isSettled = await predictionContract.isMatchSettled(gameweek, matchId)
		if (isSettled) {
			logger.warn(`Match already settled for gameweek ${gameweek}, match ${matchId}`)
			return null
		}

		logger.info(`Settling match: Gameweek ${gameweek}, Match ${matchId}`)

		const tx = await predictionContract.settleMatch(gameweek, matchId)

		logger.info(`Settlement transaction submitted: ${tx.hash}`)
		logger.info('Waiting for confirmation...')

		const receipt = await tx.wait()

		logger.info(`Match settled successfully! Tx: ${receipt.hash}, Block: ${receipt.blockNumber}`)

		return receipt.hash
	} catch (error) {
		logger.error(`Error settling match for gameweek ${gameweek}, match ${matchId}:`, error.message)

		if (error.reason) {
			logger.error(`Reason: ${error.reason}`)
		}

		throw error
	}
}

export async function getBalance() {
	try {
		if (!wallet) {
			initializeContract()
		}

		const balance = await provider.getBalance(wallet.address)
		return ethers.formatEther(balance)
	} catch (error) {
		logger.error('Error getting balance:', error.message)
		throw error
	}
}
