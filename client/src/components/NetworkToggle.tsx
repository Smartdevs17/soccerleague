import { Button } from '@/components/ui/button'
import { useNetwork } from '@/contexts/NetworkContext'
import { useAccount, useSwitchChain } from 'wagmi'
import { getChain, getNetworkInfo } from '@/lib/wagmi'
import { AlertCircle } from 'lucide-react'
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from '@/components/ui/tooltip'

export const NetworkToggle = () => {
	const { networkType, setNetworkType } = useNetwork()
	const { chainId } = useAccount()
	const { switchChain } = useSwitchChain()
	const networkInfo = getNetworkInfo(networkType)
	const targetChain = getChain(networkType)
	const isCorrectNetwork = chainId === targetChain.id

	const handleToggle = async () => {
		const newType = networkType === 'testnet' ? 'mainnet' : 'testnet'
		const newChain = getChain(newType)
		
		try {
			await switchChain({ chainId: newChain.id })
			setNetworkType(newType)
		} catch (error) {
			console.error('Failed to switch network:', error)
		}
	}

	return (
		<TooltipProvider>
			<Tooltip>
				<TooltipTrigger asChild>
					<div className="flex items-center gap-2">
						{!isCorrectNetwork && chainId && (
							<AlertCircle className="w-4 h-4 text-yellow-500" />
						)}
						<Button
							variant={isCorrectNetwork ? 'default' : 'outline'}
							size="sm"
							onClick={handleToggle}
							className="min-w-[100px]"
						>
							{networkType === 'mainnet' ? (
								<span className="flex items-center gap-1">
									<span className="w-2 h-2 bg-green-500 rounded-full"></span>
									Mainnet
								</span>
							) : (
								<span className="flex items-center gap-1">
									<span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
									Testnet
								</span>
							)}
						</Button>
					</div>
				</TooltipTrigger>
				<TooltipContent>
					<p>
						{isCorrectNetwork
							? `Connected to ${networkType === 'mainnet' ? 'Mainnet' : 'Testnet'}`
							: chainId
							? `Please switch to ${networkType === 'mainnet' ? 'Mainnet' : 'Testnet'}`
							: `Select ${networkType === 'mainnet' ? 'Mainnet' : 'Testnet'}`}
					</p>
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	)
}

