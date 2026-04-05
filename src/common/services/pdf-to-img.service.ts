import { Injectable } from '@nestjs/common';
import { fromBuffer } from 'pdf2pic';
import { Options } from 'pdf2pic/dist/types/options';
import { PDFDocument } from 'pdf-lib';
import { BufferToImagesResponse } from '../interfaces/pdf-to-image-service.interfaces';

@Injectable()
export class PdfToImageService {
  async convertPdfBufferToImages(
    pdfBuffer: Buffer,
  ): Promise<BufferToImagesResponse[]> {
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    const pages = pdfDoc.getPages();

    const result: BufferToImagesResponse[] = [];

    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];
      const { width, height } = page.getSize();
      const no = i + 1;

      const options: Options = {
        format: 'png',
        width,
        height,
        quality: 100,
        density: 300,
      };
      const convert = fromBuffer(pdfBuffer, options);
      const { buffer } = await convert(no, { responseType: 'buffer' });
      if (!buffer) {
        throw new Error('buffer undefined');
      }

      if (!buffer.length) {
        throw new Error('Invalid buffer');
      }
      result.push({
        no,
        dimensions: { width, height },
        image_buffer: buffer,
      });
    }

    return result;
  }
}
