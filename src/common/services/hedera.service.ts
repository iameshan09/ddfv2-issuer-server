import {
  AccountId,
  PrivateKey,
  Client,
  TopicCreateTransaction,
  TopicMessageSubmitTransaction,
  TransferTransaction,
  Hbar,
  Mnemonic,
  TransactionReceiptQuery,
} from '@hashgraph/sdk';
import { Injectable } from '@nestjs/common';
import { delay } from 'src/utils/helper.utils';
import HcsEventsEnum from '../enums/hcs-events.enum';
import EnvVariableService from './env-variable.service';
import HederaNetType from '../enums/hedera-net-type.enum';
import { InternalErrorException } from '../exceptions/http/internal-error.exception';
import HcsTxName from '../enums/hcs-tx-name.enum';
import { getLastSegment } from 'src/utils/url.utils';
import {
  DocDresponse,
  HCSMessageForEndorsement,
} from '../interfaces/doc.interfaces';

@Injectable()
export default class HederaService {
  private privateKey: PrivateKey;
  private accountId: AccountId;
  private apiBaseURL: string;
  private client: Client;
  private hederaNet: HederaNetType;

  constructor(private readonly env: EnvVariableService) {
    this.hederaNet = this.env.getHederaNet();
    this.apiBaseURL =
      this.hederaNet === HederaNetType.MAINNET
        ? this.env.getHederaMainnetRestApiBaseurl()
        : this.env.getHederaTestnetRestApiBaseurl();
    this.accountId = AccountId.fromString(
      this.hederaNet === HederaNetType.MAINNET
        ? this.env.getHederaMainnetOperatorId()
        : this.env.getHederaTestnetOperatorId(),
    );
  }

  async onModuleInit() {
    let dynamicPrivateKey: PrivateKey;
    let dynamicClient: Client;

    if (this.hederaNet === HederaNetType.MAINNET) {
      const mnemonic = await Mnemonic.fromString(
        this.env.getHederaMainnetMnemonic(),
      );
      dynamicPrivateKey = await mnemonic.toPrivateKey();
      dynamicClient = Client.forMainnet();
    } else {
      dynamicPrivateKey = PrivateKey.fromStringECDSA(
        this.env.getHederaTestnetOperatorPvkey(),
      );
      dynamicClient = Client.forTestnet();
    }

    this.privateKey = dynamicPrivateKey;
    this.client = dynamicClient.setOperator(this.accountId, dynamicPrivateKey);
  }

  async createTopic() {
    const { topicId } = await new TopicCreateTransaction()
      .setSubmitKey(this.privateKey.publicKey)
      .execute(this.client)
      .then((v) => v.getReceipt(this.client));

    if (!topicId) throw new InternalErrorException('topicId not found');

    return topicId.toString();
  }

  async submitMessage(topicId: string, message: string) {
    const { transactionId } = await new TopicMessageSubmitTransaction({
      topicId,
      message,
    })
      .freezeWith(this.client)
      .sign(this.privateKey)
      .then((tx) => tx.execute(this.client));

    return transactionId.toString();
  }

  async getMessage(consensusTs: string) {
    const response = await fetch(
      `${this.apiBaseURL}/api/v1/topics/messages/${consensusTs}`,
    );
    const { message } = await response.json();
    return JSON.parse(atob(message));
  }

  async getAccontId(address: string) {
    const response = await fetch(
      `${this.apiBaseURL}/api/v1/accounts/${address}`,
    );
    const { account } = await response.json();
    return account;
  }

  async transferHbar(
    privateKey: string,
    from: string,
    to: string,
    amount: number,
  ) {
    const fromAccountIdString = await this.getAccontId(from);
    if (!fromAccountIdString) {
      throw new Error(`Could not find the account id for ${from}`);
    }
    const fromAccountId = AccountId.fromString(fromAccountIdString);
    const toAccountId = AccountId.fromEvmAddress(0, 0, to);

    const myClient = Client.forTestnet().setOperator(
      fromAccountId,
      PrivateKey.fromStringECDSA(privateKey),
    );

    const sendHbar = await new TransferTransaction()
      .addHbarTransfer(fromAccountId, new Hbar(-amount)) // Sending account
      .addHbarTransfer(toAccountId, new Hbar(amount)) // Receiving account
      .execute(myClient);
    const receipt = await sendHbar.getReceipt(myClient);
    await delay(5000);
    return receipt;
  }

  async getCidNsha256(transactionId: string): Promise<DocDresponse> {
    const data =
      await this.getMessageV2<HCSMessageForEndorsement>(transactionId);
    if (data?.event !== HcsEventsEnum.ADD_DOCUMENT) {
      throw new Error('Invalid event');
    }
    const { sha256, fileUrl } = data;
    const cid = getLastSegment(fileUrl);
    let auditLogCid: string | undefined = undefined;
    if (data?.auditLogFileUrl) {
      auditLogCid = getLastSegment(data.auditLogFileUrl);
    }
    return { cid, sha256, auditLogCid };
  }

  private formatTransactionId(input: string): string {
    const [id, timestamp] = input.split('@');

    if (!id || !timestamp) {
      throw new Error(
        'Invalid input format. Expected format "x.x.x@seconds.nanos".',
      );
    }

    const [seconds, nanos] = timestamp.split('.');

    if (!seconds || !nanos) {
      throw new Error(
        'Invalid timestamp format. Expected format "seconds.nanos".',
      );
    }

    const nanosPadded = nanos.padStart(9, '0'); // ensure 9 digits

    return `${id}-${seconds}-${nanosPadded}`;
  }

  private async getTopicIdFromNewTx(transactionId: string) {
    const { topicId } = await new TransactionReceiptQuery()
      .setTransactionId(transactionId)
      .execute(this.client);

    if (!topicId) throw new Error('topicId not found');
    return topicId.toString();
  }

  async getTopicId(transactionId: string) {
    try {
      return await this.getTopicIdFromNewTx(transactionId);
    } catch (error) {
      const txId = this.formatTransactionId(transactionId);

      const response = await fetch(
        `${this.apiBaseURL}/api/v1/transactions/${txId}`,
      );

      const data = await response.json();

      if (!response.ok)
        throw new Error(
          data?._status?.messages[0]?.message || 'unexpected error occured',
        );

      if (!data?.transactions) {
        throw new Error('Missing "transactions" in the data object.');
      }

      if (!Array.isArray(data.transactions)) {
        throw new Error('"transactions" is not an array.');
      }

      if (!data.transactions.length) {
        throw new Error('"transactions" array is empty.');
      }

      if (data.transactions[0]?.name !== HcsTxName.CREATE_TOPIC) {
        throw new Error(
          `The first transaction is not of type "${HcsTxName.CREATE_TOPIC}".`,
        );
      }

      if (!data.transactions[0]?.entity_id) {
        throw new Error('Missing "entity_id" in the first transaction.');
      }

      return data.transactions[0].entity_id as string;
    }
  }

  private async getMessageConsensusTimestamp(transactionId: string) {
    const txId = this.formatTransactionId(transactionId);

    const response = await fetch(
      `${this.apiBaseURL}/api/v1/transactions/${txId}`,
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data?._status?.messages[0]?.message || 'unexpected error occured',
      );
    }

    if (!data?.transactions) {
      throw new Error('Missing "transactions" in the data object.');
    }

    if (!Array.isArray(data.transactions)) {
      throw new Error('"transactions" is not an array.');
    }

    if (!data.transactions.length) {
      throw new Error('"transactions" array is empty.');
    }

    if (data.transactions[0]?.name !== HcsTxName.SUBMIT_MESSAGE) {
      throw new Error(
        `The first transaction is not of type "${HcsTxName.SUBMIT_MESSAGE}".`,
      );
    }

    if (!data.transactions[0]?.consensus_timestamp) {
      throw new Error(
        'Missing "consensus_timestamp" in the first transaction.',
      );
    }

    return data.transactions[0].consensus_timestamp as string;
  }

  async getMessageV2<T>(transactionId: string): Promise<T> {
    const consensusTs = await this.getMessageConsensusTimestamp(transactionId);
    const response = await fetch(
      `${this.apiBaseURL}/api/v1/topics/messages/${consensusTs}`,
    );
    const { message } = await response.json();
    return JSON.parse(atob(message));
  }
}
