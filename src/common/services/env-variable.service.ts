import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import HederaNetType from '../enums/hedera-net-type.enum';
import NodeEnvEnum from '../enums/node-env.enum';

@Injectable()
class EnvVariableService {
  constructor(private readonly configService: ConfigService) {}

  getCryptoPassword() {
    return this.configService.get<string>('CRYPTO_PASSWORD') as string;
  }

  getEndorsementPublicKey() {
    return this.configService.get<string>('ENDORSEMENT_PUBLIC_KEY') as string;
  }

  getEndorsementPrivateKey() {
    return this.configService.get<string>('ENDORSEMENT_PRIVATE_KEY') as string;
  }

  getFilebaseRegion() {
    return this.configService.get<string>('FILEBASE_REGION') as string;
  }

  getFilebaseBucket() {
    return this.configService.get<string>('FILEBASE_BUCKET') as string;
  }

  getFilebaseAccessKey() {
    return this.configService.get<string>('FILEBASE_ACCESS_KEY') as string;
  }

  getFilebaseSecretKey() {
    return this.configService.get<string>('FILEBASE_SECRET_KEY') as string;
  }

  getFilebaseGatewayBaseurl() {
    return this.configService.get<string>(
      'FILEBASE_GATEAWAY_BASEURL',
    ) as string;
  }

  getIpfsGatewayBaseurl() {
    return this.configService.get<string>('IPFS_GATEAWAY_BASEURL') as string;
  }

  getHederaTestnetRestApiBaseurl() {
    return this.configService.get<string>(
      'HEDERA_TESTNET_REST_API_BASEURL',
    ) as string;
  }

  getHederaTestnetOperatorId() {
    return this.configService.get<string>(
      'HEDERA_TESTNET_OPERATOR_ID',
    ) as string;
  }

  getHederaTestnetOperatorPvkey() {
    return this.configService.get<string>(
      'HEDERA_TESTNET_OPERATOR_PVKEY',
    ) as string;
  }

  getHederaMainnetRestApiBaseurl() {
    return this.configService.get<string>(
      'HEDERA_MAINNET_REST_API_BASEURL',
    ) as string;
  }

  getHederaMainnetOperatorId() {
    return this.configService.get<string>(
      'HEDERA_MAINNET_OPERATOR_ID',
    ) as string;
  }

  getHederaMainnetMnemonic() {
    return this.configService.get<string>('HEDERA_MAINNET_MNEMONIC') as string;
  }

  getHederaNet() {
    return this.configService.get<string>('HEDERA_NET') as HederaNetType;
  }

  getWebAccountPassword() {
    return this.configService.get<string>('WEB_ACCOUNT_PASSWORD') as string;
  }

  getNodeEnv() {
    return this.configService.get<string>('NODE_ENV') as NodeEnvEnum;
  }

  getInternalClientAppBaseUrl() {
    return this.configService.get<string>('SYSTEM_CLIENT_APP') as string;
  }

  getExternalClientAppBaseUrl() {
    return this.configService.get<string>('SYSTEM_EXT_CLIENT_APP') as string;
  }

  getJwtSecret() {
    return this.configService.get<string>('JWT_SECRET') as string;
  }
}

export default EnvVariableService;
