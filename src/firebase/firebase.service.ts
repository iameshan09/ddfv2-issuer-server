import { Injectable } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { CONST_FIREBASE_APP } from './firebase.provider';

@Injectable()
export class FirebaseService {
  #messaging: admin.messaging.Messaging;
  constructor(@Inject(CONST_FIREBASE_APP) private readonly app: admin.app.App) {
    this.#messaging = app.messaging();
  }

  get messaging() {
    return this.#messaging;
  }
}
