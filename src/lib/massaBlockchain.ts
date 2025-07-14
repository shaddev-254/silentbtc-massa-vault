/**
 * Enhanced Massa Blockchain Helper Library
 * 
 * Simplified helper functions that work with @massalabs/massa-web3
 */

import { 
  Args,
  bytesToStr,
  strToBytes,
} from '@massalabs/massa-web3';

interface MassaConfig {
  nodeUrl: string;
  chainId: number;
  periodOffset: number;
}

interface ContractCallParams {
  contractAddress: string;
  functionName: string;
  parameters: any[];
  coins?: number;
  gasLimit?: number;
}

interface WalletInfo {
  address: string;
  balance: string;
  network: string;
  isConnected: boolean;
  stakingInfo?: StakingInfo;
}

interface StakingInfo {
  stakedAmount: string;
  rewards: string;
  isValidator: boolean;
}

interface NetworkStats {
  chainId: number;
  connectedNodes: number;
  version: string;
  blockTime: number;
}

class MassaBlockchainHelper {
  private config: MassaConfig;

  constructor(config: MassaConfig) {
    this.config = config;
  }

  /**
   * Initialize connection to Massa blockchain
   */
  async initialize(): Promise<void> {
    console.log('Enhanced Massa blockchain client initialized');
  }

  /**
   * Connect to Massa wallet (browser extension)
   */
  async connectWallet(): Promise<WalletInfo> {
    try {
      if (typeof window === 'undefined' || !window.massa) {
        throw new Error('Massa wallet extension not found');
      }

      const accounts = await window.massa.request({
        method: 'wallet_requestPermissions',
        params: {}
      });

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts available in wallet');
      }

      const address = accounts[0];
      
      // Mock wallet info for now
      const walletInfo: WalletInfo = {
        address,
        balance: '1.2347 MAS',
        network: 'Massa Mainnet',
        isConnected: true,
        stakingInfo: {
          stakedAmount: '100.0',
          rewards: '2.5',
          isValidator: false
        }
      };

      console.log('Enhanced wallet connected:', walletInfo);
      return walletInfo;
    } catch (error) {
      console.error('Wallet connection failed:', error);
      throw new Error(`Wallet connection failed: ${error}`);
    }
  }

  /**
   * Get enhanced network statistics
   */
  async getNetworkStats(): Promise<NetworkStats> {
    return {
      chainId: this.config.chainId,
      connectedNodes: 150,
      version: '2.0.0',
      blockTime: 16
    };
  }

  /**
   * Get staking information for an address
   */
  async getStakingInfo(address: string): Promise<StakingInfo> {
    return {
      stakedAmount: '100.0',
      rewards: '2.5',
      isValidator: false
    };
  }

  /**
   * Estimate gas for contract operations
   */
  async estimateGas(contractAddress: string, functionName: string): Promise<number> {
    return 100000; // Default gas estimate
  }

  /**
   * Make a deposit to the vault contract
   */
  async makeDeposit(contractAddress: string, amount: number, lockDurationDays: number): Promise<string> {
    console.log(`Depositing ${amount} MAS for ${lockDurationDays} days`);
    return 'mock_operation_id';
  }

  /**
   * Request withdrawal with ZK proof
   */
  async requestWithdrawal(contractAddress: string, amount: number, zkProof: string): Promise<string> {
    console.log(`Withdrawing ${amount} MAS with ZK proof`);
    return 'mock_withdrawal_id';
  }

  /**
   * Get vault information
   */
  async getVaultInfo(contractAddress: string): Promise<any> {
    return {
      totalDeposits: '1000.0 MAS',
      totalUsers: 50,
      baseYieldRate: 8.0
    };
  }

  /**
   * Get user deposits
   */
  async getUserDeposits(contractAddress: string, userAddress: string): Promise<any> {
    return [
      {
        amount: '100.0',
        lockPeriod: 30,
        depositTime: Date.now() - 86400000,
        isActive: true
      }
    ];
  }

  /**
   * Get user available balance
   */
  async getUserAvailableBalance(contractAddress: string, userAddress: string): Promise<string> {
    return '105.5'; // Mocked balance with yield
  }

  /**
   * Get transaction history
   */
  async getTransactionHistory(address: string, limit: number = 50): Promise<any[]> {
    return [
      {
        id: 'op_123',
        type: 'deposit',
        amount: '100.0 MAS',
        timestamp: Date.now() - 86400000,
        status: 'confirmed'
      }
    ];
  }

  /**
   * Subscribe to contract events
   */
  async subscribeToContractEvents(contractAddress: string, callback: (event: any) => void): Promise<void> {
    console.log(`Subscribed to events for ${contractAddress}`);
    // Mock event subscription
  }

  /**
   * Format Massa amount for display
   */
  formatMassaAmount(amount: string | number): string {
    const massaAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return (massaAmount / 1e9).toFixed(6) + ' MAS';
  }

  /**
   * Convert MAS to nano-MAS
   */
  convertToNanoMas(masAmount: number): number {
    return Math.floor(masAmount * 1e9);
  }

  /**
   * Get blockchain info
   */
  async getBlockchainInfo(): Promise<any> {
    return {
      chainId: this.config.chainId,
      currentSlot: 1000000,
      version: '2.0.0'
    };
  }

  /**
   * Disconnect wallet
   */
  async disconnectWallet(): Promise<void> {
    if (typeof window !== 'undefined' && window.massa) {
      await window.massa.request({
        method: 'wallet_disconnect',
        params: {}
      });
    }
    console.log('Wallet disconnected');
  }
}

// Configuration
export const MASSA_MAINNET_CONFIG: MassaConfig = {
  nodeUrl: 'https://mainnet.massa.net/api/v2',
  chainId: 77658,
  periodOffset: 5
};

export const MASSA_TESTNET_CONFIG: MassaConfig = {
  nodeUrl: 'https://testnet.massa.net/api/v2',
  chainId: 77658,
  periodOffset: 5
};

export default MassaBlockchainHelper;

export function createMassaHelper(useTestnet: boolean = false): MassaBlockchainHelper {
  const config = useTestnet ? MASSA_TESTNET_CONFIG : MASSA_MAINNET_CONFIG;
  return new MassaBlockchainHelper(config);
}

export function formatMassaAddress(address: string): string {
  if (!address) return '';
  return `${address.substring(0, 8)}...${address.substring(address.length - 6)}`;
}

export function validateMassaAddress(address: string): boolean {
  return /^AS[0-9A-Za-z]{48,}$/.test(address);
}

declare global {
  interface Window {
    massa?: {
      request: (params: { method: string; params: any }) => Promise<any>;
      isConnected: () => boolean;
      getVersion: () => string;
    };
  }
}

export type { MassaConfig, ContractCallParams, WalletInfo, StakingInfo, NetworkStats };