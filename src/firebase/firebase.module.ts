import { Global, Module } from '@nestjs/common';
import { FirebaseService } from './firebase.service';
import { firebaseProvider } from './firebase.provider';

@Module({
  providers: [FirebaseService, firebaseProvider],
  exports: [FirebaseService],
})
export default class FirebaseModule {}
