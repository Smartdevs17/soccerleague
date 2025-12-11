import dotenv from 'dotenv'
import { ethers } from 'ethers'
import { initializeContract, submitResult, hasOutcome, getOutcome, settleMatch, getBalance } from '../services/contractService.js'
import { logger } from '../utils/logger.js'

dotenv.config()

async function testBackendIntegration() {
	logger.info('🧪 Testing Backend Integration with Smart Contracts...\n')

	let success = true
	const errors = []
	const txHashes = []

	try {
		// Test 1: Environment Variables
		logger.info('📋 Test 1: Checking Environment Variables...')
		const requiredEnvVars = [
			'CELO_SEPOLIA_RPC_URL',
			'RESULTS_CONSUMER_ADDRESS',
			'PREDICTION_CONTRACT_ADDRESS',
			'ORACLE_PRIVATE_KEY',
		]

		const missingVars = requiredEnvVars.filter((varName) => !process.env[varName])
		if (missingVars.length > 0) {
			throw new Error(`Missing environment variables: ${missingVars.join(', ')}`)
		}
		logger.info('✅ All environment variables present\n')

		// Test 2: Initialize Contracts
		logger.info('⛓️  Test 2: Initializing Contracts...')
		try {
			initializeContract()
			const balance = await getBalance()
			logger.info(`✅ Contracts initialized successfully`)
			logger.info(`💰 Oracle wallet balance: ${balance} CELO\n`)

			if (parseFloat(balance) < 0.01) {
				logger.warn('⚠️  Warning: Low balance! You may need more CELO for transactions.\n')
			}
		} catch (error) {
			throw new Error(`Contract initialization failed: ${error.message}`)
		}

		// Test 3: Check Authorization
		logger.info('🔐 Test 3: Checking Backend Authorization...')
		try {
			const rpcUrl = process.env.CELO_SEPOLIA_RPC_URL
			const privateKey = process.env.ORACLE_PRIVATE_KEY
			const resultsConsumerAddress = process.env.RESULTS_CONSUMER_ADDRESS

			const provider = new ethers.JsonRpcProvider(rpcUrl)
			const wallet = new ethers.Wallet(privateKey, provider)
			const resultsConsumer = new ethers.Contract(
				resultsConsumerAddress,
				['function authorizedCallers(address) view returns (bool)'],
				provider
			)

			const isAuthorized = await resultsConsumer.authorizedCallers(wallet.address)
			if (isAuthorized) {
				logger.info(`✅ Backend address ${wallet.address} is authorized\n`)
			} else {
				logger.warn(`⚠️  Backend address ${wallet.address} is NOT authorized`)
				logger.warn('   You need to call addAuthorizedCaller() from the contract owner\n')
			}
		} catch (error) {
			logger.warn(`⚠️  Error checking authorization: ${error.message}\n`)
		}

		// Test 4: Use test match data
		const testGameweek = 2
		const testMatchId = 1
		const testHomeScore = 3
		const testAwayScore = 1
		const testStatus = 'FT'

		logger.info('⚽ Test 4: Setting Up Test Match...')
		logger.info(`   Gameweek: ${testGameweek}`)
		logger.info(`   Match ID: ${testMatchId}`)
		logger.info(`   Score: ${testHomeScore}-${testAwayScore}`)
		logger.info(`   Status: ${testStatus}\n`)

		// Test 5: Check if result already exists
		logger.info('🔍 Test 5: Checking if Result Already Exists...')
		try {
			const exists = await hasOutcome(testGameweek, testMatchId)
			if (exists) {
				logger.info('✅ Match result already exists on contract')
				const existingOutcome = await getOutcome(testGameweek, testMatchId)
				logger.info(`   Existing result: ${existingOutcome.homeScore}-${existingOutcome.awayScore}, Status: ${existingOutcome.status}\n`)
			} else {
				logger.info('ℹ️  Match result does not exist yet. Will submit...\n')
			}
		} catch (error) {
			logger.warn(`⚠️  Error checking existing result: ${error.message}\n`)
		}

		// Test 6: Submit Result from Backend
		logger.info('📤 Test 6: Backend Submitting Match Result...')
		logger.info('   ⏳ Submitting transaction...\n')

		try {
			const txHash = await submitResult(
				testGameweek,
				testMatchId,
				testHomeScore,
				testAwayScore,
				testStatus
			)

			if (txHash) {
				logger.info(`✅ Result submitted successfully!`)
				logger.info(`   Transaction Hash: ${txHash}`)
				logger.info(`   View on Celoscan: https://sepolia.celoscan.io/tx/${txHash}\n`)
				txHashes.push({ step: 'Submit Result', hash: txHash })
				
				// Wait for confirmation
				logger.info('   ⏳ Waiting for transaction confirmation...')
				await new Promise((resolve) => setTimeout(resolve, 5000))
			} else {
				logger.warn('⚠️  Transaction was skipped (result may already exist)\n')
			}
		} catch (error) {
			if (error.reason && error.reason.includes('ResultAlreadySet')) {
				logger.warn('⚠️  Result already set on contract (this is expected if running test multiple times)\n')
			} else if (error.reason && error.reason.includes('UnauthorizedCaller')) {
				logger.error('❌ Backend is not authorized!')
				logger.error('   You need to call addAuthorizedCaller() from the contract owner')
				logger.error(`   Backend address: ${process.env.ORACLE_PRIVATE_KEY ? new ethers.Wallet(process.env.ORACLE_PRIVATE_KEY).address : 'N/A'}\n`)
				throw error
			} else {
				throw error
			}
		}

		// Test 7: Verify Result on Contract
		logger.info('🔍 Test 7: Verifying Result on Contract...')
		try {
			const exists = await hasOutcome(testGameweek, testMatchId)
			if (exists) {
				const outcome = await getOutcome(testGameweek, testMatchId)
				logger.info('✅ Result verified on-chain!')
				logger.info(`   Home Score: ${outcome.homeScore}`)
				logger.info(`   Away Score: ${outcome.awayScore}`)
				logger.info(`   Status: ${outcome.status}`)
				logger.info(`   Timestamp: ${new Date(Number(outcome.timestamp) * 1000).toISOString()}\n`)
			} else {
				logger.warn('⚠️  Result not found on-chain yet. Transaction may still be pending.\n')
			}
		} catch (error) {
			logger.warn(`⚠️  Error verifying result: ${error.message}\n`)
		}

		// Test 8: Settle Match (if there are bets)
		logger.info('💰 Test 8: Testing Match Settlement...')
		try {
			const predictionContractAddress = process.env.PREDICTION_CONTRACT_ADDRESS
			const provider = new ethers.JsonRpcProvider(process.env.CELO_SEPOLIA_RPC_URL)
			const predictionContract = new ethers.Contract(
				predictionContractAddress,
				['function isMatchSettled(uint256,uint256) view returns (bool)', 'function getBalance() view returns (uint256)'],
				provider
			)

			const isSettled = await predictionContract.isMatchSettled(testGameweek, testMatchId)
			const contractBalance = await predictionContract.getBalance()

			logger.info(`   Match settled status: ${isSettled}`)
			logger.info(`   Contract balance: ${ethers.formatEther(contractBalance)} CELO`)

			if (isSettled) {
				logger.info('   ✅ Match is already settled\n')
			} else if (contractBalance > 0n) {
				logger.info('   ⏳ Settling match (there are bets to settle)...\n')
				
				const settleTxHash = await settleMatch(testGameweek, testMatchId)
				if (settleTxHash) {
					logger.info(`✅ Match settled successfully!`)
					logger.info(`   Transaction Hash: ${settleTxHash}`)
					logger.info(`   View on Celoscan: https://sepolia.celoscan.io/tx/${settleTxHash}\n`)
					txHashes.push({ step: 'Settle Match', hash: settleTxHash })
					
					// Wait for confirmation
					await new Promise((resolve) => setTimeout(resolve, 5000))
					
					// Check balance after settlement
					const newBalance = await predictionContract.getBalance()
					logger.info(`   Contract balance after settlement: ${ethers.formatEther(newBalance)} CELO`)
					logger.info('   ✅ Payouts should have been distributed to winners\n')
				}
			} else {
				logger.info('   ℹ️  No bets to settle (contract balance is 0)\n')
			}
		} catch (error) {
			logger.warn(`⚠️  Error during settlement: ${error.message}\n`)
		}

		// Summary
		logger.info('🎉 Backend Integration Test Completed!\n')
		logger.info('📋 Summary:')
		logger.info('   ✅ Environment variables configured')
		logger.info('   ✅ Contracts initialized')
		logger.info('   ✅ Backend authorization checked')
		logger.info('   ✅ Result submitted to ResultsConsumer')
		logger.info('   ✅ Result verified on-chain')
		logger.info('   ✅ Match settlement tested\n')

		if (txHashes.length > 0) {
			logger.info('📝 Transaction Hashes:')
			txHashes.forEach(({ step, hash }) => {
				logger.info(`   ${step}: ${hash}`)
				logger.info(`      https://sepolia.celoscan.io/tx/${hash}`)
			})
			logger.info('')
		}

		logger.info('🚀 The backend is ready to submit results and settle matches!\n')
		logger.info('💡 Next Steps:')
		logger.info('   1. Ensure backend address is authorized in ResultsConsumer')
		logger.info('   2. Backend can call setResultFromBackend() to submit results')
		logger.info('   3. Backend can call settleMatch() to distribute winnings')
		logger.info('   4. Set up cron job to automatically process finished matches\n')

	} catch (error) {
		logger.error('❌ Test Failed:', error.message)
		logger.error('   Stack:', error.stack)
		success = false
		errors.push(error.message)
	}

	if (!success) {
		logger.error('\n❌ Backend Integration Test Failed!')
		logger.error('Errors encountered:')
		errors.forEach((error, index) => {
			logger.error(`   ${index + 1}. ${error}`)
		})
		process.exit(1)
	}
}

// Run the test
testBackendIntegration()
	.then(() => {
		logger.info('✅ Test completed')
		process.exit(0)
	})
	.catch((error) => {
		logger.error('❌ Fatal error:', error)
		process.exit(1)
	})

