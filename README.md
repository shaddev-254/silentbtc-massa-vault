# SilentBTC Vault

**The world's first autonomous Bitcoin savings vault with zero-knowledge privacy on Massa blockchain.**

SilentBTC Vault combines the security of Bitcoin with the privacy of zero-knowledge proofs and the automation of Massa's Autonomous Smart Contracts (ASCs). Deposit Bitcoin, earn yield, and withdraw completely anonymously.

## 🌟 Features

- **🔒 Autonomous Smart Contracts**: Self-executing contracts that run forever without human intervention
- **👻 Zero-Knowledge Privacy**: Withdraw funds completely anonymously using cryptographic proofs
- **₿ Native Bitcoin**: No wrapped tokens - real Bitcoin with smart contract automation
- **⏰ Time-Locked Security**: Enhanced security through programmable time delays
- **📈 Automated Yield**: Earn passive income through autonomous yield distribution
- **🌐 DeWeb Integration**: Decentralized storage for proof data and web hosting

## 🏗️ Project Structure

```
silentbtc-vault/
├── src/
│   ├── components/
│   │   ├── ui/              # Shadcn UI components with vault theming
│   │   └── vault/           # SilentBTC-specific components
│   │       ├── WalletConnect.tsx
│   │       ├── DepositForm.tsx
│   │       ├── WithdrawForm.tsx
│   │       ├── VaultStats.tsx
│   │       ├── TransactionHistory.tsx
│   │       └── ZKProofSection.tsx
│   ├── lib/
│   │   └── massaBlockchain.ts   # Massa blockchain integration
│   ├── assets/
│   │   └── hero-vault.jpg       # Generated hero image
│   └── pages/
│       └── Index.tsx            # Main application page
├── contracts/
│   └── SilentBTCVault.ts        # Autonomous Smart Contract
└── scripts/
    ├── deploy.ts                # Deployment script
    └── setup.ts                 # Initial setup script
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Massa wallet browser extension
- Basic understanding of Bitcoin and zero-knowledge proofs

### Installation

1. **Clone and install dependencies:**
```bash
git clone <your-repo-url>
cd silentbtc-vault
npm install
```

2. **Start the development server:**
```bash
npm run dev
```

3. **Open your browser:**
Navigate to `http://localhost:8080`

## 🔧 Smart Contract Deployment

### Deploy to Massa Testnet

```bash
# Compile the contract
npm run build:contract

# Deploy to testnet
npm run deploy:testnet

# Deploy to mainnet (when ready)
npm run deploy:mainnet
```

### Contract Features

- **Autonomous Operations**: Uses `setInterval` for automated tasks
- **Zero-Knowledge Proofs**: Cryptographic privacy for withdrawals
- **Time-Locked Deposits**: Enhanced security through programmable delays
- **Yield Distribution**: Automated daily yield calculation and distribution
- **Withdrawal Queue**: Batched processing for gas optimization

## 💡 How It Works

### 1. **Make a Deposit**
- Connect your Massa wallet
- Transfer Bitcoin to the vault contract
- Choose your lock period (30 days to 1 year)
- Earn yield automatically

### 2. **Generate ZK Proof**
- Create cryptographic commitment to your secret
- Generate zero-knowledge proof of ownership
- No personal information revealed

### 3. **Anonymous Withdrawal**
- Submit ZK proof to verify ownership
- Autonomous contract validates proof
- Receive Bitcoin anonymously

### 4. **Autonomous Operations**
- Smart contract runs forever using ASCs
- Daily yield distribution
- Automatic withdrawal processing
- No human intervention required

## 🛡️ Security Features

- **Time-Lock Mechanism**: Funds locked for specified periods
- **Zero-Knowledge Privacy**: Mathematical proofs without revealing secrets
- **Autonomous Verification**: Smart contracts handle all operations
- **Cryptographic Security**: Advanced encryption and proof systems

## 🎨 Design System

The application uses a sophisticated design system with:
- **Bitcoin Orange** (#F7941D) for primary actions
- **Deep Blue** gradients for backgrounds
- **Purple accents** for zero-knowledge features
- **Animated effects** and hover states
- **Responsive design** for all devices

## 📚 API Reference

### Massa Blockchain Helper

```typescript
import { createMassaHelper } from '@/lib/massaBlockchain';

const massa = createMassaHelper(false); // false = mainnet, true = testnet

// Connect wallet
const walletInfo = await massa.connectWallet();

// Make deposit
const txId = await massa.makeDeposit(contractAddress, amount, lockDays);

// Request withdrawal
const txId = await massa.requestWithdrawal(
  contractAddress, 
  amount, 
  zkCommitment, 
  zkNullifier, 
  zkProof
);
```

### Smart Contract Methods

```typescript
// Deposit Bitcoin
deposit(lockDurationDays: number): void

// Request withdrawal with ZK proof
requestWithdrawal(
  amount: Amount,
  zkCommitment: string,
  zkNullifier: string,
  zkProof: string
): void

// View functions
getVaultInfo(): string
getUserDeposits(user: Address): string
getUserAvailableBalance(user: Address): string
```

## 🔮 Future Enhancements

- **Multi-Asset Support**: Support for other cryptocurrencies
- **Advanced ZK Circuits**: More sophisticated privacy features
- **Mobile App**: Native mobile applications
- **DeFi Integration**: Liquidity provision and yield farming
- **DAO Governance**: Community-driven development

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines and code of conduct.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## ⚠️ Disclaimer

This is experimental software. Use at your own risk. Always verify smart contracts and do your own research before depositing funds.

## 🔗 Links

- [Massa Documentation](https://docs.massa.net/)
- [Zero-Knowledge Proofs Explained](https://ethereum.org/en/zero-knowledge-proofs/)
- [Autonomous Smart Contracts](https://docs.massa.net/docs/build/autonomous-sc)

---

Built with ❤️ on Massa blockchain for a more private and autonomous future.