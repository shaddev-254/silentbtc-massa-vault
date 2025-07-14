/**
 * Massa Blockchain Helper Library
 * 
 * Helper functions for interacting with Massa blockchain,
 * sending transactions, and managing wallet connections.
 */

import { 
  Client,
  WalletClient,
  PublicApiClient,
  SmartContractsClient,
  ProviderType,
  IProvider,
  ICallData,
  IDeployData,
  ITransactionData,
  Args,
  Address,
  Amount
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
  coins?: Amount;
  gasLimit?: number;
}

interface DeployContractParams {
  bytecode: Uint8Array;
  constructorParameters: any[];
  coins?: Amount;
  gasLimit?: number;
}

interface WalletInfo {
  address: string;
  balance: string;
  network: string;
  isConnected: boolean;
}

class MassaBlockchainHelper {
  private client: Client | null = null;
  private walletClient: WalletClient | null = null;
  private publicApi: PublicApiClient | null = null;
  private smartContracts: SmartContractsClient | null = null;
  private provider: IProvider | null = null;
  private config: MassaConfig;

  constructor(config: MassaConfig) {
    this.config = config;
  }

  /**
   * Initialize connection to Massa blockchain
   */
  async initialize(): Promise<void> {
    try {
      // Initialize the main client
      this.client = new Client({
        providers: [
          {
            url: this.config.nodeUrl,
            type: ProviderType.PUBLIC
          }
        ],
        retryStrategyOn: true
      });

      // Initialize sub-clients
      this.publicApi = this.client.publicApi();
      this.smartContracts = this.client.smartContracts();
      this.walletClient = this.client.wallet();

      console.log('Massa blockchain client initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Massa client:', error);
      throw new Error(`Massa initialization failed: ${error}`);
    }
  }

  /**
   * Connect to Massa wallet (browser extension)
   */
  async connectWallet(): Promise<WalletInfo> {
    if (!this.walletClient) {
      throw new Error('Massa client not initialized');
    }

    try {
      // Check if Massa wallet is available
      if (typeof window === 'undefined' || !window.massa) {
        throw new Error('Massa wallet extension not found');
      }

      // Request wallet connection
      const accounts = await window.massa.request({
        method: 'wallet_requestPermissions',
        params: {}
      });

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts available in wallet');
      }

      const address = accounts[0];
      
      // Get wallet balance
      const balanceInfo = await this.publicApi!.getAddresses([address]);
      const balance = balanceInfo[0]?.candidate_balance || '0';

      const walletInfo: WalletInfo = {
        address,
        balance: this.formatMassaAmount(balance),
        network: 'Massa Mainnet',
        isConnected: true
      };

      console.log('Wallet connected:', walletInfo);
      return walletInfo;
    } catch (error) {
      console.error('Wallet connection failed:', error);
      throw new Error(`Wallet connection failed: ${error}`);
    }
  }

  /**
   * Deploy the SilentBTC Vault contract
   */
  async deployVaultContract(
    contractBytecode: Uint8Array,
    minLockDays: number = 30,
    maxLockDays: number = 365,
    baseYieldRate: number = 800
  ): Promise<string> {
    if (!this.smartContracts || !this.walletClient) {
      throw new Error('Massa client not initialized');
    }

    try {
      const deployParams: IDeployData = {
        fee: 0.01,
        maxGas: 200000,
        gasPrice: 0.001,
        coins: 0,
        contractDataBinary: contractBytecode,
        parameters: new Args()
          .addU32(minLockDays)
          .addU32(maxLockDays)
          .addU32(baseYieldRate)
          .serialize()
      };

      const operationId = await this.smartContracts.deploySmartContract(deployParams);
      
      // Wait for deployment confirmation
      const deploymentResult = await this.waitForOperation(operationId);
      
      if (deploymentResult.status === 'success' && deploymentResult.contractAddress) {
        console.log('Vault contract deployed at:', deploymentResult.contractAddress);
        return deploymentResult.contractAddress;
      } else {
        throw new Error('Contract deployment failed');
      }
    } catch (error) {
      console.error('Contract deployment failed:', error);
      throw new Error(`Contract deployment failed: ${error}`);
    }
  }

  /**
   * Make a deposit to the vault contract
   */
  async makeDeposit(
    contractAddress: string, 
    amount: Amount, 
    lockDurationDays: number
  ): Promise<string> {
    const params: ContractCallParams = {
      contractAddress,
      functionName: 'deposit',
      parameters: [lockDurationDays],
      coins: amount,
      gasLimit: 100000
    };

    return this.callContract(params);
  }

  /**
   * Request withdrawal with ZK proof
   */
  async requestWithdrawal(
    contractAddress: string,
    amount: Amount,
    zkCommitment: string,
    zkNullifier: string,
    zkProof: string
  ): Promise<string> {
    const params: ContractCallParams = {
      contractAddress,
      functionName: 'requestWithdrawal',
      parameters: [amount, zkCommitment, zkNullifier, zkProof],
      gasLimit: 150000
    };

    return this.callContract(params);
  }

  /**
   * Get vault information
   */
  async getVaultInfo(contractAddress: string): Promise<any> {
    return this.readContract(contractAddress, 'getVaultInfo', []);
  }

  /**
   * Get user deposits
   */
  async getUserDeposits(contractAddress: string, userAddress: string): Promise<any> {
    return this.readContract(contractAddress, 'getUserDeposits', [userAddress]);
  }

  /**
   * Get user available balance
   */
  async getUserAvailableBalance(contractAddress: string, userAddress: string): Promise<string> {
    return this.readContract(contractAddress, 'getUserAvailableBalanceView', [userAddress]);
  }

  /**
   * Generic contract call function
   */
  private async callContract(params: ContractCallParams): Promise<string> {
    if (!this.smartContracts) {
      throw new Error('Massa client not initialized');
    }

    try {
      const callData: ICallData = {
        fee: 0.01,
        maxGas: params.gasLimit || 100000,
        gasPrice: 0.001,
        coins: params.coins || 0,
        targetAddress: params.contractAddress,
        functionName: params.functionName,
        parameter: this.serializeParameters(params.parameters)
      };

      const operationId = await this.smartContracts.callSmartContract(callData);
      
      // Wait for transaction confirmation
      await this.waitForOperation(operationId);
      
      console.log(`Contract call ${params.functionName} completed:`, operationId);
      return operationId;
    } catch (error) {
      console.error(`Contract call ${params.functionName} failed:`, error);
      throw new Error(`Contract call failed: ${error}`);
    }
  }

  /**
   * Read from contract (view function)
   */
  private async readContract(
    contractAddress: string, 
    functionName: string, 
    parameters: any[]
  ): Promise<any> {
    if (!this.smartContracts) {
      throw new Error('Massa client not initialized');
    }

    try {
      const readData = {
        maxGas: 100000,
        targetAddress: contractAddress,
        targetFunction: functionName,
        parameter: this.serializeParameters(parameters)
      };

      const result = await this.smartContracts.readSmartContract(readData);
      
      // Parse result if it's JSON
      try {
        return JSON.parse(result.returnValue);
      } catch {
        return result.returnValue;
      }
    } catch (error) {
      console.error(`Contract read ${functionName} failed:`, error);
      throw new Error(`Contract read failed: ${error}`);
    }
  }

  /**
   * Wait for operation to be confirmed
   */
  private async waitForOperation(operationId: string, timeoutMs: number = 60000): Promise<any> {
    if (!this.publicApi) {
      throw new Error('Public API not initialized');
    }

    const startTime = Date.now();
    
    while (Date.now() - startTime < timeoutMs) {
      try {
        const status = await this.publicApi.getOperationStatus([operationId]);
        
        if (status && status[0]) {
          const opStatus = status[0];
          
          if (opStatus.is_operation_final) {
            return {
              status: opStatus.operation_status === 'Success' ? 'success' : 'failed',
              contractAddress: opStatus.operation_status === 'Success' 
                ? this.extractContractAddress(opStatus) 
                : null
            };
          }
        }
        
        // Wait before next check
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        console.warn('Error checking operation status:', error);
      }
    }
    
    throw new Error('Operation timeout');
  }

  /**
   * Extract contract address from operation result
   */
  private extractContractAddress(operationStatus: any): string | null {
    // Implementation depends on Massa's response format
    // This is a simplified version
    if (operationStatus.operation_result && operationStatus.operation_result.created_addresses) {
      return operationStatus.operation_result.created_addresses[0];
    }
    return null;
  }

  /**
   * Serialize parameters for contract calls
   */
  private serializeParameters(parameters: any[]): Uint8Array {
    const args = new Args();
    
    for (const param of parameters) {
      if (typeof param === 'string') {
        args.addString(param);
      } else if (typeof param === 'number') {
        args.addU32(param);
      } else if (typeof param === 'bigint') {
        args.addU64(param);
      } else if (Array.isArray(param)) {
        // Handle arrays if needed
        args.addArray(param, (item) => {
          if (typeof item === 'string') return args.addString(item);
          if (typeof item === 'number') return args.addU32(item);
          return args.addString(JSON.stringify(item));
        });
      } else {
        // Default to string representation
        args.addString(JSON.stringify(param));
      }
    }
    
    return args.serialize();
  }

  /**
   * Format Massa amount for display
   */
  private formatMassaAmount(amount: string | number): string {
    const massaAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return (massaAmount / 1e9).toFixed(6); // Convert from nano-MAS to MAS
  }

  /**
   * Convert MAS to nano-MAS
   */
  convertToNanoMas(masAmount: number): Amount {
    return Math.floor(masAmount * 1e9);
  }

  /**
   * Get current blockchain info
   */
  async getBlockchainInfo(): Promise<any> {
    if (!this.publicApi) {
      throw new Error('Public API not initialized');
    }

    try {
      const nodeStatus = await this.publicApi.getNodeStatus();
      return {
        chainId: nodeStatus.chain_id,
        currentSlot: nodeStatus.current_slot,
        connectedNodes: nodeStatus.connected_nodes_count,
        version: nodeStatus.version
      };
    } catch (error) {
      console.error('Failed to get blockchain info:', error);
      throw new Error(`Failed to get blockchain info: ${error}`);
    }
  }

  /**
   * Disconnect wallet
   */
  async disconnectWallet(): Promise<void> {
    if (typeof window !== 'undefined' && window.massa) {
      try {
        await window.massa.request({
          method: 'wallet_disconnect',
          params: {}
        });
        console.log('Wallet disconnected');
      } catch (error) {
        console.warn('Failed to disconnect wallet:', error);
      }
    }
  }
}

// Default configuration for Massa mainnet
export const MASSA_MAINNET_CONFIG: MassaConfig = {
  nodeUrl: 'https://mainnet.massa.net/api/v2',
  chainId: 77658,
  periodOffset: 5
};

// Default configuration for Massa testnet
export const MASSA_TESTNET_CONFIG: MassaConfig = {
  nodeUrl: 'https://testnet.massa.net/api/v2',
  chainId: 77658,
  periodOffset: 5
};

// Export the helper class
export default MassaBlockchainHelper;

// Utility functions
export function createMassaHelper(useTestnet: boolean = false): MassaBlockchainHelper {
  const config = useTestnet ? MASSA_TESTNET_CONFIG : MASSA_MAINNET_CONFIG;
  return new MassaBlockchainHelper(config);
}

export function formatMassaAddress(address: string): string {
  if (!address) return '';
  return `${address.substring(0, 8)}...${address.substring(address.length - 6)}`;
}

export function validateMassaAddress(address: string): boolean {
  // Basic validation for Massa address format
  return /^AS[0-9A-Za-z]{48,}$/.test(address);
}

// Type declarations for Massa wallet
declare global {
  interface Window {
    massa?: {
      request: (params: { method: string; params: any }) => Promise<any>;
      isConnected: () => boolean;
      getVersion: () => string;
    };
  }
}