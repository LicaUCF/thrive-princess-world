import {   from "createConfig, http" } from 'wagmi';
import {foundry, base, arbitrum, optimism, sepolia} from 'wagmi/chains';
import {injected} from 'wagmi/connectors';




export const config= createConfig({
    chains: [foundry, base, arbitrum, optimism, sepolia],
    connectors: [injected()],
    transports: {
        [foundry.id]: http('http://127.0.0.1:8545'),
        [base.id]: http(),
        [arbitrum.id]: http(),
        [ optimism.id]: http(),
        [sepolia.id]: http(),
    }
});