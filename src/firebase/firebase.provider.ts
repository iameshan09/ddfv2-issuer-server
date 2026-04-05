import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';
import { unescapeNewlines } from 'src/utils/helper.utils';

const CONST_FIREBASE_APP = 'FIREBASE_APP';

import { Provider } from '@nestjs/common';

const firebaseProvider: Provider = {
  provide: CONST_FIREBASE_APP,
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => {
    const firebaseConfig: admin.ServiceAccount = {
      projectId: configService.get<string>('FIREBASE_PROJECT_ID'),
      privateKey: unescapeNewlines(
        configService.get<string>('FIREBASE_PRIVATE_KEY') || '',
      ),
      clientEmail: configService.get<string>('FIREBASE_CLIENT_EMAIL'),
    };

    return admin.initializeApp({
      credential: admin.credential.cert(firebaseConfig),
    });
  },
};

export { firebaseProvider, CONST_FIREBASE_APP };
