/**
 * SilentBTC Vault - Autonomous Smart Contract (ASC)
 * 
 * A self-executing Bitcoin savings vault with zero-knowledge privacy features.
 * Runs forever on Massa blockchain using Autonomous Smart Contracts.
 */

import { 
  Address,
  Amount,
  Storage,
  Context,
  generateEvent,
  createSC,
  call,
  callerHasWriteAccess,
  transferCoins,
  setInterval as massaSetInterval,
  clearInterval
} from '@massalabs/massa-web3';

// Storage keys
const DEPOSITS_KEY = 'deposits';
const TOTAL_BALANCE_KEY = 'total_balance';
const VAULT_CONFIG_KEY = 'vault_config';
const ZK_PROOFS_KEY = 'zk_proofs';
const WITHDRAWAL_QUEUE_KEY = 'withdrawal_queue';

// Events
const DEPOSIT_EVENT = 'Deposit';
const WITHDRAWAL_EVENT = 'Withdrawal';
const ZK_PROOF_VERIFIED_EVENT = 'ZKProofVerified';

interface Deposit {
  id: string;
  owner: Address;
  amount: Amount;
  lockUntil: number;
  createdAt: number;
  isActive: boolean;
}

interface VaultConfig {
  minLockPeriod: number; // in milliseconds
  maxLockPeriod: number;
  yieldRate: number; // basis points (100 = 1%)
  zkProofRequired: boolean;
  lastYieldDistribution: number;
}

interface ZKProof {
  commitment: string;
  nullifierHash: string;
  proof: string;
  isUsed: boolean;
}

interface WithdrawalRequest {
  id: string;
  requester: Address;
  amount: Amount;
  zkProofHash: string;
  requestedAt: number;
  processed: boolean;
}

/**
 * Initialize the vault with default configuration
 */
export function constructor(
  minLockDays: number = 30,
  maxLockDays: number = 365,
  baseYieldRate: number = 800 // 8% annual yield
): void {
  const config: VaultConfig = {
    minLockPeriod: minLockDays * 24 * 60 * 60 * 1000,
    maxLockPeriod: maxLockDays * 24 * 60 * 60 * 1000,
    yieldRate: baseYieldRate,
    zkProofRequired: true,
    lastYieldDistribution: Date.now()
  };

  Storage.set(VAULT_CONFIG_KEY, JSON.stringify(config));
  Storage.set(DEPOSITS_KEY, JSON.stringify([]));
  Storage.set(TOTAL_BALANCE_KEY, '0');
  Storage.set(ZK_PROOFS_KEY, JSON.stringify({}));
  Storage.set(WITHDRAWAL_QUEUE_KEY, JSON.stringify([]));

  // Start autonomous operations
  startAutonomousOperations();

  generateEvent(
    'VaultInitialized',
    [config.minLockPeriod.toString(), config.maxLockPeriod.toString(), config.yieldRate.toString()]
  );
}

/**
 * Make a Bitcoin deposit to the vault
 */
export function deposit(lockDurationDays: number): void {
  const caller = Context.caller();
  const transferredAmount = Context.transferredCoins();
  
  if (transferredAmount === 0) {
    throw new Error('No coins transferred');
  }

  const config = getVaultConfig();
  const lockDuration = lockDurationDays * 24 * 60 * 60 * 1000;
  
  if (lockDuration < config.minLockPeriod || lockDuration > config.maxLockPeriod) {
    throw new Error(`Lock period must be between ${config.minLockPeriod / (24 * 60 * 60 * 1000)} and ${config.maxLockPeriod / (24 * 60 * 60 * 1000)} days`);
  }

  const depositId = generateDepositId();
  const newDeposit: Deposit = {
    id: depositId,
    owner: caller,
    amount: transferredAmount,
    lockUntil: Date.now() + lockDuration,
    createdAt: Date.now(),
    isActive: true
  };

  // Update storage
  const deposits = getDeposits();
  deposits.push(newDeposit);
  Storage.set(DEPOSITS_KEY, JSON.stringify(deposits));

  const totalBalance = getTotalBalance() + transferredAmount;
  Storage.set(TOTAL_BALANCE_KEY, totalBalance.toString());

  generateEvent(DEPOSIT_EVENT, [
    caller.toString(),
    transferredAmount.toString(),
    newDeposit.lockUntil.toString(),
    depositId
  ]);
}

/**
 * Request withdrawal with zero-knowledge proof
 */
export function requestWithdrawal(
  amount: Amount,
  zkCommitment: string,
  zkNullifier: string,
  zkProof: string
): void {
  const caller = Context.caller();
  
  // Verify ZK proof
  if (!verifyZKProof(zkCommitment, zkNullifier, zkProof)) {
    throw new Error('Invalid zero-knowledge proof');
  }

  // Check if nullifier has been used
  const proofs = getZKProofs();
  if (proofs[zkNullifier]) {
    throw new Error('Zero-knowledge proof already used');
  }

  // Verify user has sufficient unlocked balance
  const userBalance = getUserAvailableBalance(caller);
  if (userBalance < amount) {
    throw new Error('Insufficient available balance');
  }

  // Store the proof as used
  proofs[zkNullifier] = {
    commitment: zkCommitment,
    nullifierHash: zkNullifier,
    proof: zkProof,
    isUsed: true
  };
  Storage.set(ZK_PROOFS_KEY, JSON.stringify(proofs));

  // Create withdrawal request
  const withdrawalId = generateWithdrawalId();
  const withdrawalRequest: WithdrawalRequest = {
    id: withdrawalId,
    requester: caller,
    amount: amount,
    zkProofHash: zkNullifier,
    requestedAt: Date.now(),
    processed: false
  };

  const withdrawalQueue = getWithdrawalQueue();
  withdrawalQueue.push(withdrawalRequest);
  Storage.set(WITHDRAWAL_QUEUE_KEY, JSON.stringify(withdrawalQueue));

  generateEvent(ZK_PROOF_VERIFIED_EVENT, [
    caller.toString(),
    amount.toString(),
    zkNullifier,
    withdrawalId
  ]);
}

/**
 * Process withdrawal (called by autonomous contract)
 */
export function processWithdrawal(withdrawalId: string): void {
  // Only the contract itself can call this
  if (!callerHasWriteAccess()) {
    throw new Error('Unauthorized: Only autonomous contract can process withdrawals');
  }

  const withdrawalQueue = getWithdrawalQueue();
  const withdrawalIndex = withdrawalQueue.findIndex(w => w.id === withdrawalId && !w.processed);
  
  if (withdrawalIndex === -1) {
    throw new Error('Withdrawal request not found or already processed');
  }

  const withdrawal = withdrawalQueue[withdrawalIndex];
  
  // Execute the withdrawal
  transferCoins(withdrawal.requester, withdrawal.amount);
  
  // Mark as processed
  withdrawal.processed = true;
  Storage.set(WITHDRAWAL_QUEUE_KEY, JSON.stringify(withdrawalQueue));

  // Update total balance
  const totalBalance = getTotalBalance() - withdrawal.amount;
  Storage.set(TOTAL_BALANCE_KEY, totalBalance.toString());

  generateEvent(WITHDRAWAL_EVENT, [
    withdrawal.requester.toString(),
    withdrawal.amount.toString(),
    withdrawalId
  ]);
}

/**
 * Distribute yield to active deposits (autonomous function)
 */
export function distributeYield(): void {
  if (!callerHasWriteAccess()) {
    throw new Error('Unauthorized: Only autonomous contract can distribute yield');
  }

  const config = getVaultConfig();
  const currentTime = Date.now();
  const timeSinceLastDistribution = currentTime - config.lastYieldDistribution;
  
  // Only distribute if at least 24 hours have passed
  if (timeSinceLastDistribution < 24 * 60 * 60 * 1000) {
    return;
  }

  const deposits = getDeposits();
  let totalYieldDistributed = 0;

  for (const deposit of deposits) {
    if (deposit.isActive && deposit.lockUntil > currentTime) {
      // Calculate daily yield
      const dailyYield = (deposit.amount * config.yieldRate) / (365 * 10000);
      deposit.amount += dailyYield;
      totalYieldDistributed += dailyYield;
    }
  }

  // Update storage
  Storage.set(DEPOSITS_KEY, JSON.stringify(deposits));
  
  config.lastYieldDistribution = currentTime;
  Storage.set(VAULT_CONFIG_KEY, JSON.stringify(config));

  generateEvent('YieldDistributed', [
    totalYieldDistributed.toString(),
    currentTime.toString()
  ]);
}

/**
 * Start autonomous operations using setInterval
 */
function startAutonomousOperations(): void {
  // Process withdrawals every 5 minutes
  massaSetInterval(() => {
    const withdrawalQueue = getWithdrawalQueue();
    for (const withdrawal of withdrawalQueue) {
      if (!withdrawal.processed) {
        try {
          processWithdrawal(withdrawal.id);
        } catch (error) {
          console.log(`Failed to process withdrawal ${withdrawal.id}: ${error}`);
        }
      }
    }
  }, 5 * 60 * 1000);

  // Distribute yield daily
  massaSetInterval(() => {
    try {
      distributeYield();
    } catch (error) {
      console.log(`Failed to distribute yield: ${error}`);
    }
  }, 24 * 60 * 60 * 1000);

  // Clean up old processed withdrawals weekly
  massaSetInterval(() => {
    cleanupProcessedWithdrawals();
  }, 7 * 24 * 60 * 60 * 1000);
}

/**
 * Verify zero-knowledge proof (simplified implementation)
 */
function verifyZKProof(commitment: string, nullifier: string, proof: string): boolean {
  // In a real implementation, this would use a proper ZK proof verification library
  // For demo purposes, we do basic validation
  
  if (!commitment || !nullifier || !proof) {
    return false;
  }

  // Basic format validation
  if (commitment.length < 32 || nullifier.length < 32 || proof.length < 64) {
    return false;
  }

  // TODO: Implement proper zk-SNARK verification
  // This would typically use libraries like circomlib or snarkjs
  return true;
}

/**
 * Get user's available (unlocked) balance
 */
function getUserAvailableBalance(user: Address): Amount {
  const deposits = getDeposits();
  const currentTime = Date.now();
  let availableBalance = 0;

  for (const deposit of deposits) {
    if (deposit.owner === user && deposit.isActive && deposit.lockUntil <= currentTime) {
      availableBalance += deposit.amount;
    }
  }

  return availableBalance;
}

/**
 * Clean up old processed withdrawals
 */
function cleanupProcessedWithdrawals(): void {
  const withdrawalQueue = getWithdrawalQueue();
  const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
  
  const cleanedQueue = withdrawalQueue.filter(w => 
    !w.processed || w.requestedAt > oneWeekAgo
  );
  
  Storage.set(WITHDRAWAL_QUEUE_KEY, JSON.stringify(cleanedQueue));
}

// Helper functions
function getVaultConfig(): VaultConfig {
  const configStr = Storage.get(VAULT_CONFIG_KEY);
  return configStr ? JSON.parse(configStr) : null;
}

function getDeposits(): Deposit[] {
  const depositsStr = Storage.get(DEPOSITS_KEY);
  return depositsStr ? JSON.parse(depositsStr) : [];
}

function getTotalBalance(): Amount {
  const balanceStr = Storage.get(TOTAL_BALANCE_KEY);
  return balanceStr ? parseInt(balanceStr, 10) : 0;
}

function getZKProofs(): Record<string, ZKProof> {
  const proofsStr = Storage.get(ZK_PROOFS_KEY);
  return proofsStr ? JSON.parse(proofsStr) : {};
}

function getWithdrawalQueue(): WithdrawalRequest[] {
  const queueStr = Storage.get(WITHDRAWAL_QUEUE_KEY);
  return queueStr ? JSON.parse(queueStr) : [];
}

function generateDepositId(): string {
  return `dep_${Date.now()}_${Math.random().toString(36).substring(7)}`;
}

function generateWithdrawalId(): string {
  return `wd_${Date.now()}_${Math.random().toString(36).substring(7)}`;
}

// Public view functions
export function getVaultInfo(): string {
  const config = getVaultConfig();
  const totalBalance = getTotalBalance();
  const deposits = getDeposits();
  
  return JSON.stringify({
    totalBalance,
    activeDeposits: deposits.filter(d => d.isActive).length,
    config
  });
}

export function getUserDeposits(user: Address): string {
  const deposits = getDeposits();
  const userDeposits = deposits.filter(d => d.owner === user && d.isActive);
  return JSON.stringify(userDeposits);
}

export function getUserAvailableBalanceView(user: Address): string {
  return getUserAvailableBalance(user).toString();
}