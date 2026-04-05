import * as crypto from 'crypto';
import * as forge from 'node-forge';
import { Injectable } from '@nestjs/common';
import { generateMnemonic, mnemonicToSeed } from 'bip39';
import EnvVariableService from './env-variable.service';

@Injectable()
export default class CryptoService {
  private iv = Buffer.alloc(16, 0);
  private algorithm = 'aes-256-cbc';
  private key: Buffer<ArrayBufferLike>;
  constructor(private readonly env: EnvVariableService) {
    this.key = crypto.scryptSync(this.env.getCryptoPassword(), 'GfG', 32);
  }

  encrypt(data: string): string {
    const cipher = crypto.createCipheriv(this.algorithm, this.key, this.iv);
    let encryptedData = cipher.update(data, 'utf-8', 'hex');
    encryptedData += cipher.final('hex');
    return encryptedData;
  }

  decrypt(encryptedData: string): string {
    const decipher = crypto.createDecipheriv(this.algorithm, this.key, this.iv);
    let data = decipher.update(encryptedData, 'hex', 'utf-8');
    data += decipher.final('utf8');
    return data;
  }

  getKeyPair() {
    const keypair = forge.pki.rsa.generateKeyPair({ bits: 2048, e: 0x10001 });
    const publicKey = forge.pki.publicKeyToPem(keypair.publicKey);
    const privateKey = forge.pki.privateKeyToPem(keypair.privateKey);
    return { publicKey, privateKey };
  }

  encryptPrivateKey(privateKeyPem: string, encryptionKey: string) {
    const salt = forge.random.getBytesSync(128);
    const key = forge.pkcs5.pbkdf2(encryptionKey, salt, 1000, 16, 'sha256');
    const iv = forge.random.getBytesSync(16);
    const cipher = forge.cipher.createCipher('AES-GCM', key);
    cipher.start({ iv });
    cipher.update(forge.util.createBuffer(privateKeyPem, 'utf8'));
    cipher.finish();
    const encryptedPrivateKey = cipher.output.getBytes();
    const tag = cipher.mode.tag.getBytes();
    return {
      encryptedPrivateKey,
      salt: forge.util.encode64(salt),
      iv: forge.util.encode64(iv),
      tag: forge.util.encode64(tag),
    };
  }

  decryptPrivateKey(
    encPrivateKey: string,
    encryptionKey: string,
    encodeSalt: string,
    encodeIv: string,
    encodedTag: string,
  ) {
    try {
      const salt = forge.util.decode64(encodeSalt);
      const iv = forge.util.decode64(encodeIv);
      const decodedTag = forge.util.decode64(encodedTag);
      const tag = forge.util.createBuffer(decodedTag);
      const key = forge.pkcs5.pbkdf2(encryptionKey, salt, 1000, 16, 'sha256');
      const decipher = forge.cipher.createDecipher('AES-GCM', key);
      decipher.start({ iv, tag });
      decipher.update(forge.util.createBuffer(encPrivateKey));
      decipher.finish();
      const decryptedValue = decipher.output.toString();
      return decryptedValue;
    } catch (err) {
      throw new Error(err);
    }
  }

  encryptWithPass(data: string, password: string): string {
    const key = crypto.scryptSync(password, 'GfG', 32);
    const cipher = crypto.createCipheriv(this.algorithm, key, this.iv);
    let encryptedData = cipher.update(data, 'utf-8', 'hex');
    encryptedData += cipher.final('hex');
    return encryptedData;
  }

  decryptWithPass(encryptedData: string, password: string): string {
    const key = crypto.scryptSync(password, 'GfG', 32);
    const decipher = crypto.createDecipheriv(this.algorithm, key, this.iv);
    let data = decipher.update(encryptedData, 'hex', 'utf-8');
    data += decipher.final('utf8');
    return data;
  }

  encryptWithPublicKey(data: string, publicKey: string) {
    const key = forge.pki.publicKeyFromPem(publicKey);
    const result = key.encrypt(data);
    return forge.util.encode64(result);
  }

  decryptWithPrivateKey(data: string, privateKey: string) {
    const key = forge.pki.privateKeyFromPem(privateKey);
    return key.decrypt(forge.util.decode64(data));
  }

  hashString(data: string) {
    const hashSum = crypto.createHash('sha256');
    hashSum.update(data, 'utf8');
    return hashSum.digest('hex');
  }

  getNewPassword() {
    return crypto.randomBytes(16).toString('hex');
  }

  getBinaryAddress(value: string) {
    const hashSum = crypto.createHash('sha256');
    hashSum.update(value, 'utf8');
    const sha256 = hashSum.digest('hex');
    return '0x'.concat(sha256);
  }

  encryptString(data: string) {
    const cipher = crypto.createCipheriv(this.algorithm, this.key, this.iv);
    let encryptedData = cipher.update(data, 'utf-8', 'hex');
    encryptedData += cipher.final('hex');
    return encryptedData;
  }

  decryptString(encData: string) {
    const decipher = crypto.createDecipheriv(this.algorithm, this.key, this.iv);
    let data = decipher.update(encData, 'hex', 'utf-8');
    data += decipher.final('utf8');
    return data;
  }

  hashBuffer(data: Buffer) {
    const hashSum = crypto.createHash('sha256');
    hashSum.update(data);
    return hashSum.digest('hex');
  }

  encryptFile(inputBuffer: Buffer, pubKey: string) {
    const publicKey = forge.pki.publicKeyFromPem(pubKey);

    const decPass = crypto.randomBytes(16).toString('hex');

    let encPass = publicKey.encrypt(decPass);

    let salt = forge.random.getBytesSync(128);

    const key = forge.pkcs5.pbkdf2(decPass, salt, 10000, 32);

    let iv = forge.random.getBytesSync(16);

    const cipher = forge.cipher.createCipher('AES-CBC', key);

    cipher.start({ iv });

    cipher.update(forge.util.createBuffer(inputBuffer.toString('binary')));

    cipher.finish();
    const encrypted = forge.util.createBuffer();

    encrypted.putBuffer(cipher.output);

    const bufferEnc = Buffer.from(encrypted.getBytes(), 'binary');

    encPass = forge.util.encode64(encPass);
    salt = forge.util.encode64(salt);
    iv = forge.util.encode64(iv);

    return {
      bufferEnc,
      encPass,
      salt,
      iv,
    };
  }

  decryptFile(
    encryptedBuffer: Buffer,
    pvtKey: string,
    { enc_pass, salt, iv }: { enc_pass: string; salt: string; iv: string },
  ) {
    try {
      const privateKey = forge.pki.privateKeyFromPem(pvtKey);
      const decryptedPassword = privateKey.decrypt(
        forge.util.decode64(enc_pass),
      );
      const key = forge.pkcs5.pbkdf2(
        decryptedPassword,
        forge.util.decode64(salt),
        10000,
        32,
      );
      const decipher = forge.cipher.createDecipher('AES-CBC', key);
      decipher.start({
        iv: forge.util.decode64(iv),
      });
      const encBuffer = Buffer.from(encryptedBuffer);
      decipher.update(forge.util.createBuffer(encBuffer));
      decipher.finish();
      const decrypted = forge.util.createBuffer();
      decrypted.putBuffer(decipher.output);
      return Buffer.from(decrypted.getBytes(), 'binary');
    } catch (err) {
      console.error(err);
      throw new Error('Encryption failed');
    }
  }

  proxyReEncryption(privateKey: string, encPass: string, publicKey2: string) {
    const priv2 = forge.pki.privateKeyFromPem(privateKey);
    const decPass = priv2.decrypt(forge.util.decode64(encPass));
    const valPublicKey = forge.pki.publicKeyFromPem(publicKey2);
    const encPass2 = valPublicKey.encrypt(decPass);
    return forge.util.encode64(encPass2);
  }

  getMnemonic() {
    return generateMnemonic(128);
  }

  async getKeyPairUsingMnemonic(mnemonic = this.getMnemonic()) {
    const seed = (await mnemonicToSeed(mnemonic)).toString('hex');
    const prng = forge.random.createInstance();
    prng.seedFileSync = () => seed;
    // const keypair = forge.pki.rsa.generateKeyPair({ bits: 2048, e: 0x10001 });
    const keypair = forge.pki.rsa.generateKeyPair({
      bits: 2048,
      e: 0x10001,
      prng,
    });
    const publicKey = forge.pki.publicKeyToPem(keypair.publicKey);
    const privateKey = forge.pki.privateKeyToPem(keypair.privateKey);
    return { publicKey, privateKey, mnemonic };
  }

  isIdenticalPublicKeys(pubKey1: string, pubKey2: string) {
    const key1 = forge.pki.publicKeyFromPem(pubKey1);
    const key2 = forge.pki.publicKeyFromPem(pubKey2);

    const pem1 = forge.pki.publicKeyToPem(key1);
    const pem2 = forge.pki.publicKeyToPem(key2);

    return pem1 === pem2;
  }

  decryptFileV2(
    encryptedBuffer: Buffer,
    decryptedPassword: string,
    salt: string,
    iv: string,
  ) {
    try {
      const key = forge.pkcs5.pbkdf2(
        decryptedPassword,
        forge.util.decode64(salt),
        10000,
        32,
      );
      const decipher = forge.cipher.createDecipher('AES-CBC', key);
      decipher.start({
        iv: forge.util.decode64(iv),
      });
      const encBuffer = Buffer.from(encryptedBuffer);
      decipher.update(forge.util.createBuffer(encBuffer));
      decipher.finish();
      const decrypted = forge.util.createBuffer();
      decrypted.putBuffer(decipher.output);
      return Buffer.from(decrypted.getBytes(), 'binary');
    } catch (err) {
      console.error(err);
      throw new Error('Encryption failed');
    }
  }

  generateSystemCertificate() {
    const pki = forge.pki;
    const keys = pki.rsa.generateKeyPair(2048);
    const cert = pki.createCertificate();

    cert.publicKey = keys.publicKey;
    cert.serialNumber = 'SYSTEM-0001';
    cert.validity.notBefore = new Date();
    cert.validity.notAfter = new Date();
    cert.validity.notAfter.setFullYear(
      cert.validity.notAfter.getFullYear() + 5,
    );

    const attrs = [
      { name: 'commonName', value: 'System Certification Authority' },
      { name: 'organizationName', value: 'Certified Documents Inc.' },
    ];

    cert.setSubject(attrs);
    cert.setIssuer(attrs);
    cert.sign(keys.privateKey, forge.md.sha256.create());

    // Convert to PKCS#12
    const password = 'system-cert-password'; // Use a secure password
    const p12Asn1 = forge.pkcs12.toPkcs12Asn1(keys.privateKey, cert, password, {
      friendlyName: 'System Certificate',
    });
    const p12Der = forge.asn1.toDer(p12Asn1).getBytes();
    const p12Buffer = Buffer.from(p12Der, 'binary');

    return {
      p12Buffer, // This is what node-signpdf expects
      password, // Store the password for later use
    };
  }
}
