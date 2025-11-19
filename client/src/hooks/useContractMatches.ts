/**
 * Hook to fetch matches from PredictionContract
 * Fetches bets from the contract and groups them by match
 */

import { useMemo, useState, useEffect } from 'react'
import { useAccount, useReadContract, usePublicClient } from 'wagmi'
import { CONTRACTS, ABIS } from '@/lib/contracts'
import { formatEther } from 'viem'
import { Match } from '@/types/match'
import { useUpcomingFixturesQuery } from '@/hooks/useMockData'
import { useTeamLogos } from '@/hooks/useTeamLogos'
import { ApiFixture } from '@/store/fixtures'

interface BetData {
	betId: bigint
	bettor: `0x${string}`
	gameweek: bigint
	matchId: bigint
	amount: bigint
	prediction: bigint // 0 = HOME, 1 = DRAW, 2 = AWAY
	isSettled: boolean
	isWinner: boolean
	timestamp: bigint
}

interface MatchData {
	gameweek: number
	matchId: number
	bets: BetData[]
	isSettled: boolean
	totalAmount: bigint
	homeBets: BetData[]
	drawBets: BetData[]
	awayBets: BetData[]
}

/**
 * Fetch all bets and group them by match
 */
export const useContractMatches = () => {
	const { address, isConnected } = useAccount()
	const publicClient = usePublicClient()
	const { fixtures } = useUpcomingFixturesQuery()
	const { getTeamLogo } = useTeamLogos()
	const [bets, setBets] = useState<BetData[]>([])
	const [isLoading, setIsLoading] = useState(false)
	const [error, setError] = useState<Error | null>(null)

	// Get total number of bets
	const { data: nextBetId } = useReadContract({
		address: CONTRACTS.PREDICTION_CONTRACT,
		abi: ABIS.PREDICTION_CONTRACT,
		functionName: 'nextBetId',
		query: {
			enabled: isConnected,
			refetchInterval: 5000, // Refetch every 5 seconds to catch new bets
		},
	})

	// Log when nextBetId changes
	useEffect(() => {
		if (nextBetId !== undefined) {
			console.log('📊 [useContractMatches] nextBetId updated:', {
				nextBetId: Number(nextBetId),
				shouldFetchBets: Number(nextBetId) > 0,
				currentBetCount: bets.length,
			})
		}
	}, [nextBetId, bets.length])

	// Fetch all bets from contract
	useEffect(() => {
		if (!isConnected || !publicClient || !nextBetId || nextBetId === 0n) {
			setBets([])
			return
		}

		const fetchAllBets = async () => {
			setIsLoading(true)
			setError(null)

			try {
				const betPromises: Promise<BetData | null>[] = []
				
				// Limit to first 100 bets to avoid too many calls
				const maxBets = 100
				const betCount = Number(nextBetId) > maxBets ? maxBets : Number(nextBetId)
				
				// Create promises for all bet IDs
				for (let i = 0; i < betCount; i++) {
					const betId = BigInt(i)
					const promise = publicClient.readContract({
						address: CONTRACTS.PREDICTION_CONTRACT,
						abi: ABIS.PREDICTION_CONTRACT,
						functionName: 'getBet',
						args: [betId],
					}).then((bet: any) => {
						if (bet && bet.bettor && bet.bettor !== '0x0000000000000000000000000000000000000000') {
							return {
								betId: betId,
								bettor: bet.bettor as `0x${string}`,
								gameweek: bet.gameweek,
								matchId: bet.matchId,
								amount: bet.amount,
								prediction: bet.prediction,
								isSettled: bet.isSettled,
								isWinner: bet.isWinner,
								timestamp: bet.timestamp,
							} as BetData
						}
						return null
					}).catch((err) => {
						console.warn(`Failed to fetch bet ${i}:`, err)
						return null
					})

					betPromises.push(promise)
				}

				const results = await Promise.all(betPromises)
				const validBets = results.filter((bet): bet is BetData => bet !== null)
				
				// Check for specific match bets (12346 and 12347)
				const targetMatchBets = validBets.filter(b => 
					Number(b.matchId) === 12346 || 
					Number(b.matchId) === 12347 ||
					(Number(b.gameweek) === 1 && (Number(b.matchId) === 12346 || Number(b.matchId) === 12347))
				)
				
				console.log(`✅ [useContractMatches] Fetched ${validBets.length} bets from contract`, {
					totalBets: betCount,
					validBets: validBets.length,
					nextBetId: Number(nextBetId),
					targetMatchBets: targetMatchBets.length > 0 ? targetMatchBets.map(b => ({
						betId: Number(b.betId),
						gameweek: Number(b.gameweek),
						matchId: Number(b.matchId),
						matchKey: `${Number(b.gameweek)}-${Number(b.matchId)}`,
						bettor: b.bettor,
						prediction: Number(b.prediction),
						amount: formatEther(b.amount),
					})) : 'No bets found for matches 12346 or 12347',
					allBets: validBets.map(b => ({
						betId: Number(b.betId),
						gameweek: Number(b.gameweek),
						matchId: Number(b.matchId),
						bettor: b.bettor,
						prediction: Number(b.prediction),
						amount: formatEther(b.amount),
						isSettled: b.isSettled,
					})),
				})
				setBets(validBets)
			} catch (err) {
				console.error('Error fetching bets:', err)
				setError(err instanceof Error ? err : new Error('Failed to fetch bets'))
			} finally {
				setIsLoading(false)
			}
		}

		fetchAllBets()
	}, [isConnected, publicClient, nextBetId])

	// Group bets by match
	const matches = useMemo(() => {
		const matchMap = new Map<string, MatchData>()

		console.log('🔄 [useContractMatches] Grouping bets into matches...', {
			totalBets: bets.length,
		})

		bets.forEach((bet) => {
			const key = `${bet.gameweek}-${bet.matchId}`
			
			if (!matchMap.has(key)) {
				matchMap.set(key, {
					gameweek: Number(bet.gameweek),
					matchId: Number(bet.matchId),
					bets: [],
					isSettled: bet.isSettled, // Use bet's isSettled as initial value
					totalAmount: 0n,
					homeBets: [],
					drawBets: [],
					awayBets: [],
				})
			}

			const match = matchMap.get(key)!
			match.bets.push(bet)
			match.totalAmount += bet.amount
			
			// If any bet is settled, the match is settled
			if (bet.isSettled) {
				match.isSettled = true
			}

			// Group by prediction
			if (bet.prediction === 0n) {
				match.homeBets.push(bet)
			} else if (bet.prediction === 1n) {
				match.drawBets.push(bet)
			} else {
				match.awayBets.push(bet)
			}
		})

		const matchesArray = Array.from(matchMap.values())
		console.log('📊 [useContractMatches] Matches grouped:', {
			totalMatches: matchesArray.length,
			matches: matchesArray.map(m => ({
				key: `${m.gameweek}-${m.matchId}`,
				gameweek: m.gameweek,
				matchId: m.matchId,
				betCount: m.bets.length,
				isSettled: m.isSettled,
				totalAmount: formatEther(m.totalAmount),
				bets: m.bets.map(b => ({
					betId: Number(b.betId),
					bettor: b.bettor,
					prediction: Number(b.prediction),
					amount: formatEther(b.amount),
					isSettled: b.isSettled,
				})),
			})),
		})
		
		// Log specific matches if they exist (12346 and 12347)
		const targetMatches = matchesArray.filter(m => 
			m.matchId === 12346 || 
			m.matchId === 12347 || 
			(m.gameweek === 1 && (m.matchId === 12346 || m.matchId === 12347))
		)
		
		if (targetMatches.length > 0) {
			targetMatches.forEach(targetMatch => {
				console.log(`🎯 [useContractMatches] Found target match (${targetMatch.matchId}):`, {
					key: `${targetMatch.gameweek}-${targetMatch.matchId}`,
					betCount: targetMatch.bets.length,
					expectedBetCount: 2,
					hasEnoughBets: targetMatch.bets.length >= 2,
					bets: targetMatch.bets.map(b => ({
						betId: Number(b.betId),
						bettor: b.bettor,
						prediction: Number(b.prediction),
						amount: formatEther(b.amount),
					})),
				})
				
				if (targetMatch.bets.length === 1) {
					console.warn(`⚠️ [useContractMatches] Match ${targetMatch.matchId} only has 1 bet! Expected 2.`)
					console.warn('   This means the new bet either:')
					console.warn('   1. Hasn\'t been confirmed on-chain yet')
					console.warn('   2. Hasn\'t been fetched (nextBetId not updated)')
					console.warn('   3. Was placed with different gameweek/matchId')
				}
			})
		} else {
			console.log('❌ [useContractMatches] Target matches (12346, 12347) not found in grouped matches')
			console.log('   Available matches:', matchesArray.map(m => `${m.gameweek}-${m.matchId}`))
		}

		return matchesArray
	}, [bets])

	// Helper function to find fixture by matchId
	const findFixture = useMemo(() => {
		return (matchId: number): ApiFixture | null => {
			// Try to match by externalId first (string match)
			let fixture = fixtures.find(f => f.externalId === matchId.toString())
			// If not found, try matching by id
			if (!fixture) {
				fixture = fixtures.find(f => parseInt(f.id) === matchId || parseInt(f.externalId) === matchId)
			}
			return fixture || null
		}
	}, [fixtures])

	// Convert to Match format for UI
	const openMatches = useMemo(() => {
		// Open matches are those with exactly 1 bet (waiting for opponent)
		const open = matches
			.filter((m) => !m.isSettled && m.bets.length === 1)
			.map((m) => {
				const fixture = findFixture(m.matchId)
				
				// If fixture found, use real data; otherwise use placeholder
				const fixtureData = fixture ? {
					id: parseInt(fixture.externalId || fixture.id),
					date: fixture.kickoffTime,
					homeTeam: fixture.homeTeam,
					awayTeam: fixture.awayTeam,
					homeTeamLogo: getTeamLogo(fixture.homeTeamId, fixture.homeTeam),
					awayTeamLogo: getTeamLogo(fixture.awayTeamId, fixture.awayTeam),
					status: fixture.status === 'pending' ? 'upcoming' as const :
					        fixture.status === 'live' ? 'live' as const :
					        fixture.status === 'finished' ? 'finished' as const : 'upcoming' as const,
					league: 'Premier League',
				} : {
					id: m.matchId,
					date: new Date(Number(m.bets[0]?.timestamp || 0n) * 1000).toISOString(),
					homeTeam: `Match ${m.matchId}`,
					awayTeam: `Opponent ${m.matchId}`,
					homeTeamLogo: '',
					awayTeamLogo: '',
					status: 'upcoming' as const,
					league: 'Premier League',
				}

				return {
					id: `${m.gameweek}-${m.matchId}`,
					creator: m.bets[0]?.bettor || '0x0',
					stake: m.bets[0]?.amount.toString() || '0',
					fixtureId: m.matchId,
					fixture: fixtureData,
					creatorPrediction: m.bets[0]?.prediction === 0n ? 'home' : m.bets[0]?.prediction === 1n ? 'draw' : 'away',
					settled: m.isSettled,
					status: m.isSettled ? 'completed' : 'open' as const,
					createdAt: Number(m.bets[0]?.timestamp || 0n),
				} as Match
			})
		
		console.log('📋 [useContractMatches] Open matches:', {
			count: open.length,
			matches: open.map(m => {
				const matchKey = m.id.split('-')
				const matchData = matches.find(ma => `${ma.gameweek}-${ma.matchId}` === m.id)
				return {
					id: m.id,
					gameweek: matchKey[0],
					matchId: matchKey[1],
					fixtureId: m.fixtureId,
					actualBetCount: matchData?.bets.length || 0, // Actual bet count from grouped matches
					creator: m.creator,
					status: m.status,
				}
			}),
		})
		
		return open
	}, [matches, findFixture, getTeamLogo])

	const activeMatches = useMemo(() => {
		// Active matches are those with multiple bets but not settled
		const active = matches
			.filter((m) => !m.isSettled && m.bets.length > 1)
			.map((m) => {
				const fixture = findFixture(m.matchId)
				
				const fixtureData = fixture ? {
					id: parseInt(fixture.externalId || fixture.id),
					date: fixture.kickoffTime,
					homeTeam: fixture.homeTeam,
					awayTeam: fixture.awayTeam,
					homeTeamLogo: getTeamLogo(fixture.homeTeamId, fixture.homeTeam),
					awayTeamLogo: getTeamLogo(fixture.awayTeamId, fixture.awayTeam),
					status: fixture.status === 'live' ? 'live' as const : 'upcoming' as const,
					league: 'Premier League',
				} : {
					id: m.matchId,
					date: new Date(Number(m.bets[0]?.timestamp || 0n) * 1000).toISOString(),
					homeTeam: `Match ${m.matchId}`,
					awayTeam: `Opponent ${m.matchId}`,
					homeTeamLogo: '',
					awayTeamLogo: '',
					status: 'live' as const,
					league: 'Premier League',
				}

				return {
					id: `${m.gameweek}-${m.matchId}`,
					creator: m.bets[0]?.bettor || '0x0',
					joiner: m.bets.length > 1 ? m.bets[1]?.bettor : undefined,
					stake: m.bets[0]?.amount.toString() || '0',
					fixtureId: m.matchId,
					fixture: fixtureData,
					creatorPrediction: m.bets[0]?.prediction === 0n ? 'home' : m.bets[0]?.prediction === 1n ? 'draw' : 'away',
					joinerPrediction: m.bets.length > 1 
						? (m.bets[1]?.prediction === 0n ? 'home' : m.bets[1]?.prediction === 1n ? 'draw' : 'away')
						: undefined,
					settled: false,
					status: 'active' as const,
					createdAt: Number(m.bets[0]?.timestamp || 0n),
				} as Match
			})
		
		console.log('🎯 [useContractMatches] Active matches:', {
			count: active.length,
			matches: active.map(m => {
				const matchKey = m.id.split('-')
				const matchData = matches.find(ma => `${ma.gameweek}-${ma.matchId}` === m.id)
				return {
					id: m.id,
					gameweek: matchKey[0],
					matchId: matchKey[1],
					fixtureId: m.fixtureId,
					actualBetCount: matchData?.bets.length || 0, // Actual bet count from grouped matches
					creator: m.creator,
					joiner: m.joiner,
					status: m.status,
				}
			}),
		})
		
		return active
	}, [matches, fixtures, getTeamLogo])

	const completedMatches = useMemo(() => {
		return matches
			.filter((m) => m.isSettled)
			.map((m) => {
				const fixture = findFixture(m.matchId)
				const winnerBet = m.bets.find((b) => b.isWinner)
				
				const fixtureData = fixture ? {
					id: parseInt(fixture.externalId || fixture.id),
					date: fixture.kickoffTime,
					homeTeam: fixture.homeTeam,
					awayTeam: fixture.awayTeam,
					homeTeamLogo: getTeamLogo(fixture.homeTeamId, fixture.homeTeam),
					awayTeamLogo: getTeamLogo(fixture.awayTeamId, fixture.awayTeam),
					status: 'finished' as const,
					league: 'Premier League',
					score: fixture.homeScore !== undefined && fixture.awayScore !== undefined ? {
						home: fixture.homeScore,
						away: fixture.awayScore,
					} : undefined,
				} : {
					id: m.matchId,
					date: new Date(Number(m.bets[0]?.timestamp || 0n) * 1000).toISOString(),
					homeTeam: `Match ${m.matchId}`,
					awayTeam: `Opponent ${m.matchId}`,
					homeTeamLogo: '',
					awayTeamLogo: '',
					status: 'finished' as const,
					league: 'Premier League',
				}

				return {
					id: `${m.gameweek}-${m.matchId}`,
					creator: m.bets[0]?.bettor || '0x0',
					joiner: m.bets.length > 1 ? m.bets[1]?.bettor : undefined,
					stake: m.bets[0]?.amount.toString() || '0',
					fixtureId: m.matchId,
					fixture: fixtureData,
					creatorPrediction: m.bets[0]?.prediction === 0n ? 'home' : m.bets[0]?.prediction === 1n ? 'draw' : 'away',
					joinerPrediction: m.bets.length > 1 
						? (m.bets[1]?.prediction === 0n ? 'home' : m.bets[1]?.prediction === 1n ? 'draw' : 'away')
						: undefined,
					settled: true,
					winner: winnerBet?.bettor,
					status: 'completed' as const,
					createdAt: Number(m.bets[0]?.timestamp || 0n),
				} as Match
			})
	}, [matches, fixtures, getTeamLogo])

	return {
		openMatches,
		activeMatches,
		completedMatches,
		isLoading,
		error,
		openMatchesCount: openMatches.length,
		activeMatchesCount: activeMatches.length,
		completedMatchesCount: completedMatches.length,
	}
}

