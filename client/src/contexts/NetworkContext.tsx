import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { NetworkType, getChain, getNetworkType } from '@/lib/wagmi'
import { useAccount } from 'wagmi'

type NetworkContextType = {
	networkType: NetworkType
	setNetworkType: (type: NetworkType) => void
}

const NetworkContext = createContext<NetworkContextType | undefined>(undefined)

export const NetworkProvider = ({ children }: { children: ReactNode }) => {
	const { chainId } = useAccount()
	const [networkType, setNetworkTypeState] = useState<NetworkType>(() => {
		// Load from localStorage or default to testnet
		const saved = localStorage.getItem('networkType') as NetworkType
		return saved === 'mainnet' ? 'mainnet' : 'testnet'
	})

	// Sync network type with connected chain
	useEffect(() => {
		if (chainId) {
			const chainNetworkType = getNetworkType(chainId)
			if (chainNetworkType !== networkType) {
				setNetworkTypeState(chainNetworkType)
				localStorage.setItem('networkType', chainNetworkType)
			}
		}
	}, [chainId, networkType])

	const setNetworkType = (type: NetworkType) => {
		setNetworkTypeState(type)
		localStorage.setItem('networkType', type)
	}

	return (
		<NetworkContext.Provider value={{ networkType, setNetworkType }}>
			{children}
		</NetworkContext.Provider>
	)
}

export const useNetwork = () => {
	const context = useContext(NetworkContext)
	if (context === undefined) {
		throw new Error('useNetwork must be used within a NetworkProvider')
	}
	return context
}

