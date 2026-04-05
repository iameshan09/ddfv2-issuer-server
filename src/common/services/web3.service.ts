import { Injectable, NotFoundException } from '@nestjs/common';
import {
  TransactionRevertInstructionError,
  Web3,
  Web3Account,
  Contract,
} from 'web3';
import * as Script from '../../contracts/DDFV2_1.3.2.json';
import Networks from '../interfaces/networks';
import networks from '../constants/networks';
import EvmTransaction from '../interfaces/evm-transaction';
import EnvVariableService from './env-variable.service';
import { getLastSegment } from 'src/utils/url.utils';

@Injectable()
export default class Web3Service {
  private defaultWeb3AccountPassword: string;
  constructor(private readonly env: EnvVariableService) {
    this.defaultWeb3AccountPassword = this.env.getWebAccountPassword();
  }

  private getWeb3(networkId: number): Web3 {
    const network = networks[networkId as keyof Networks];
    return new Web3(new Web3.providers.HttpProvider(network.provider));
  }

  private getContract(networkId: number, from?: string) {
    const web3 = this.getWeb3(networkId);
    const deployedNetwork = Script.networks[networkId as keyof Networks];
    return new web3.eth.Contract(Script.abi, deployedNetwork.address, { from });
  }

  private async buildAndSendTx({
    contract,
    method,
    args,
    from,
    web3,
  }: {
    contract: Contract<typeof Script.abi>;
    method: string;
    args: any[];
    from: string;
    web3: Web3;
  }) {
    const tx = contract.methods[method](...args);
    const gasPrice = await web3.eth.getGasPrice();
    const data = tx.encodeABI();
    const gasLimit = await tx.estimateGas({ from });

    return web3.eth.sendTransaction({
      from,
      to: contract.options.address,
      data,
      gasPrice,
      gasLimit,
    });
  }

  async getBalance(
    address: string,
    networkId: number,
    raw: boolean = false,
  ): Promise<string> {
    try {
      const web3 = this.getWeb3(networkId);
      const network = networks[networkId as keyof Networks];
      const balance = await web3.eth.getBalance(address);
      const ethBal = web3.utils.fromWei(balance, 'ether');
      const roundedEthBal = parseFloat(ethBal).toFixed(4);
      if (raw) {
        return roundedEthBal;
      }
      return `${roundedEthBal} ${network.symbol}`;
    } catch {
      return 'Failed to retrieve balance';
    }
  }

  getSymbol(networkId: number) {
    const network = networks[networkId as keyof Networks];
    return network.symbol;
  }

  getAccount(privateKey: string, networkId: number) {
    const web3 = this.getWeb3(networkId);
    return web3.eth.accounts.privateKeyToAccount(privateKey);
  }

  createNewWeb3Account(networkId: number) {
    const web3 = this.getWeb3(networkId);
    return web3.eth.accounts.create();
  }

  async getKeyStoreFromAccount(
    account: Web3Account,
    password = this.defaultWeb3AccountPassword,
  ) {
    return await account.encrypt(password);
  }

  async getAccountFromKeystore(
    networkId: number,
    keystore: string,
    password = this.defaultWeb3AccountPassword,
  ) {
    const web3 = this.getWeb3(networkId);
    return web3.eth.accounts.decrypt(keystore, password);
  }

  async addDocumentV2(
    _orgId: string,
    _docId: string,
    _holderId: string,
    _hash: string,
    _tokenURI: string,
    keystore: string,
    networkId: number,
  ) {
    try {
      const web3 = this.getWeb3(networkId);
      const account = await web3.eth.accounts.decrypt(
        keystore,
        this.defaultWeb3AccountPassword,
      );
      web3.eth.accounts.wallet.add(account);
      const contract = this.getContract(networkId, account.address);
      return await this.buildAndSendTx({
        contract,
        method: 'registerDocument',
        args: [_orgId, _docId, _holderId, _hash, _tokenURI],
        from: account.address,
        web3,
      });
    } catch (err) {
      console.log('err', err);
      throw new Error(this.filterError(err));
    }
  }

  async sendEth(
    privateKey: string,
    to: string,
    amount: number,
    networkId: number,
  ) {
    const web3 = this.getWeb3(networkId);
    const account = web3.eth.accounts.privateKeyToAccount(privateKey);
    const gasPrice = await web3.eth.getGasPrice();
    const signedTx = await web3.eth.accounts.signTransaction(
      {
        from: account.address,
        to,
        value: web3.utils.toWei(amount, 'ether'),
        // gasPrice,
      },
      account.privateKey.slice(2),
    );

    const receipt = await web3.eth.sendSignedTransaction(
      signedTx.rawTransaction,
    );
    return receipt;
  }

  async getWalletDetails(address: string, networkId: number) {
    const web3 = this.getWeb3(networkId);
    const network = networks[networkId as keyof Networks];
    const balance = await web3.eth.getBalance(address);
    const ethBalance = web3.utils.fromWei(balance, 'ether');
    const { symbol } = network;
    return { address, ethBalance, symbol };
  }

  async getTransaction(
    txHash: string,
    networkId: number,
  ): Promise<EvmTransaction> {
    const web3 = this.getWeb3(networkId);
    const transaction = await web3.eth.getTransaction(txHash);
    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }
    const block = await web3.eth.getBlock(transaction.blockNumber);
    if (!block) {
      throw new Error('Block not found');
    }

    const block_timestamp = Number(block.timestamp) * 1000;

    return {
      hash: transaction.hash,
      block_timestamp,
      from_address: transaction.from,
      to_address: transaction.to,
    };
  }

  async getCidNsha256(
    tenantIdBinaryAddr: string,
    idBinaryAddr: string,
    networkId: number,
  ) {
    const contract = this.getContract(networkId);
    const result: {
      '0': string;
      '1': string;
    } = await contract.methods
      .getDocById(idBinaryAddr, tenantIdBinaryAddr)
      .call();
    const sha256 = result['0'];
    const fileUrl = result['1'];
    const cid = getLastSegment(fileUrl);
    return { cid, sha256 };
  }

  filterError(err: TransactionRevertInstructionError) {
    if ([100, 402].includes(err.code)) {
      return 'Insufficient funds';
    }
    return err.message;
  }

  private createNewWeb3AccountV2(web3: Web3, networkId: number) {
    return web3.eth.accounts.create();
  }
}
