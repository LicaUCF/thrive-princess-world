export const REWARDS_CONTRACT_ADDRESS =
  '0xD469fD317066bAdE3ccd4B5e8726169Ae85Bc0e6';

export const REWARDS_ABI = [
  {
    type: 'function',
    name: 'pointsBalance',
    stateMutability: 'view',
    inputs: [{ name: '', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }]
  },
  {
    type: 'function',
    name: 'loanCreditApplied',
    stateMutability: 'view',
    inputs: [{ name: '', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }]
  },
  {
    type: 'function',
    name: 'internetCreditApplied',
    stateMutability: 'view',
    inputs: [{ name: '', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }]
  },
  {
    type: 'function',
    name: 'electricityCreditApplied',
    stateMutability: 'view',
    inputs: [{ name: '', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }]
  },
  {
    type: 'function',
    name: 'eduCertificateCreditEarned',
    stateMutability: 'view',
    inputs: [{ name: '', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }]
  },
  {
    type: 'function',
    name: 'cellBillCreditApplied',
    stateMutability: 'view',
    inputs: [{ name: '', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }]
  },
  {
    type: 'function',
    name: 'claimPoints',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'amount', type: 'uint256' }],
    outputs: []
  },
  {
    type: 'function',
    name: 'redeemForLoanCredit',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'pointsToBurn', type: 'uint256' }],
    outputs: []
  },
  {
    type: 'function',
    name: 'redeemForInternetCredit',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'pointsToBurn', type: 'uint256' }],
    outputs: []
  },
  {
    type: 'function',
    name: 'redeemForElectricityCredit',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'pointsToBurn', type: 'uint256' }],
    outputs: []
  },
  {
    type: 'function',
    name: 'redeemCertCredit',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'pointsToBurn', type: 'uint256' }],
    outputs: []
  },
  {
    type: 'function',
    name: 'redeemForCellCredit',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'pointsToBurn', type: 'uint256' }],
    outputs: []
  }
];
