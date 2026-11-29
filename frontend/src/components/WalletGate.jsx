import { useEffect, useState } from 'react';
import { useAccount, useConnect, useDisconnect, useSignMessage } from 'wagmi';
import { db } from '../db';

export default function WalletGate() {
  const { address, isConnected } = useAccount();
  const { connectors, connect, isPending: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();
  const { signMessageAsync, isPending: isSigning } = useSignMessage();
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    let active = true;
    async function checkProfile() {
      if (!address) {
        if (active) setVerified(false);
        return;
      }
      const profile = await db.profiles.get(address.toLowerCase());
      if (active) setVerified(Boolean(profile?.signedNonceAt));
    }
    checkProfile();
    return () => {
      active = false;
    };
  }, [address]);

  async function handleVerifyIdentity() {
    if (!address) return;
    const message = `Sign in to ThrivePath P2P\nWallet: ${address}\nTimestamp: ${Date.now()}`;
    await signMessageAsync({ message });

    const normalized = address.toLowerCase();
    await db.profiles.put({
      address: normalized,
      username: `${address.slice(0, 6)}...${address.slice(-4)}`,
      signedNonceAt: Date.now(),
      createdAt: Date.now()
    });
    setVerified(true);
  }

  if (!isConnected) {
    return (
      <div>
        {connectors.map((connector) => (
          <button
            key={connector.uid}
            type="button"
            disabled={isConnecting}
            onClick={() => connect({ connector })}
          >
            {isConnecting ? 'Connecting...' : `Connect ${connector.name}`}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div>
      <span>
        Wallet: <strong>{address}</strong>
      </span>
      {!verified && (
        <button type="button" disabled={isSigning} onClick={handleVerifyIdentity}>
          {isSigning ? 'Signing...' : 'Sign Challenge to Activate Profile'}
        </button>
      )}
      {verified && <span> • Local Profile Active</span>}
      <button type="button" onClick={() => disconnect()}>
        Disconnect
      </button>
    </div>
  );
}
