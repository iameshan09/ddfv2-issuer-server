import { Injectable } from '@nestjs/common';
import { InternalErrorException } from '../exceptions/http/internal-error.exception';

@Injectable()
class CustomFetchService {
  constructor() {}

  async fetchFileBuffer(src: string) {
    let response = await fetch(src);
    if (response.status !== 200) {
      throw new InternalErrorException('Unable to get file');
    }
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return buffer;
  }
}

export default CustomFetchService;
