import Dimensions from './dimenstions.interface';

interface BufferToImagesResponse {
  no: number;
  dimensions: Dimensions;
  image_buffer: Buffer;
}

export { BufferToImagesResponse };
