import { Injectable } from '@nestjs/common';
import Position from '../interfaces/postion.interface';
import Font from '../schemas/font.schema';
import Dimensions from '../interfaces/dimenstions.interface';
import * as PDFDocument from 'pdfkit';
import { PassThrough } from 'stream';
import { InternalErrorException } from '../exceptions/http/internal-error.exception';
import * as getStream from 'get-stream';
import { isValidPDFKitFont } from 'src/utils/pdfkit.utils';
import PDFKitFont from '../enums/pdfkit.fonts.enum';
import SizeOf from 'image-size';
import { PDFFont, PDFDocument as PDFLibDocument, StandardFonts } from 'pdf-lib';

interface PdfBuilderOptionComponent {
  position: Position;
  dimensions: Dimensions;
}

export interface PdfBuilderOptionImageComponent
  extends PdfBuilderOptionComponent {
  buffer: Buffer;
}

export interface PdfBuilderOptionTextComponent
  extends PdfBuilderOptionComponent {
  value: string;
  font: Font;
}

export interface PdfBuilderOptionPage {
  no: number;
  buffer: Buffer;
  dimensions: Dimensions;
  image_components: PdfBuilderOptionImageComponent[];
  text_components: PdfBuilderOptionTextComponent[];
  resized_dimensions?: Dimensions;
}

export interface PdfBuilderOptions {
  pages: PdfBuilderOptionPage[];
}

export interface PdfBuilderOptionsV2 {
  buffer: Buffer;
  pages: Omit<PdfBuilderOptionPage, 'buffer'>[];
}

@Injectable()
export class CustomPdfBuilderService {
  constructor() {}

  private readonly FALLBACK_FONT = PDFKitFont.TimesBold;

  async buildPdf(options: PdfBuilderOptions) {
    if (!options.pages.length) throw new InternalErrorException('No pages');
    const sortedPages = options.pages.sort((a, b) => a.no - b.no);
    const firstPage = sortedPages[0];
    const doc = new PDFDocument({
      size: [firstPage.dimensions.width, firstPage.dimensions.height],

      margin: 0,
    });
    const passThrough = new PassThrough();
    doc.pipe(passThrough);
    sortedPages.forEach((page, index) => {
      const {
        image_components,
        text_components,
        dimensions,
        resized_dimensions,
      } = page;
      if (index > 0)
        doc.addPage({
          size: [dimensions.width, dimensions.height],
          margin: 0,
        });
      const imageSize = SizeOf(page.buffer);
      doc.image(page.buffer, 0, 0, {
        width: imageSize.width,
        height: imageSize.height,
      });
      if (!image_components.length && !text_components.length) return;
      if (!resized_dimensions)
        throw new InternalErrorException('Resized dimensions are required');

      page.image_components.forEach((image) => {
        const { relativeX, relativeY } = this.calculateRelativePosition(
          image.position,
          resized_dimensions,
        );

        const { relativeHeight, relativeWidth } =
          this.calculateRelativeDimensions(
            image.dimensions,
            resized_dimensions,
          );

        const { absoluteX, absoluteY } = this.calculateAbsolutePosition(
          relativeX,
          relativeY,
          dimensions,
        );

        const { absoluteHeight, absoluteWidth } =
          this.calculateAbsoluteDimensions(
            relativeWidth,
            relativeHeight,
            dimensions,
          );

        doc.image(image.buffer, absoluteX, absoluteY, {
          height: absoluteHeight,
        });
      });
      page.text_components.forEach((data) => {
        const font = isValidPDFKitFont(data?.font?.style)
          ? data.font.style
          : this.FALLBACK_FONT;
        const text = data.value;
        doc.font(font);
        doc.fontSize(this.pxToPt(data.font.size));
        doc.fillColor('black');

        const { relativeX, relativeY } = this.calculateRelativePosition(
          data.position,
          resized_dimensions,
        );

        const { absoluteX, absoluteY } = this.calculateAbsolutePosition(
          relativeX,
          relativeY,
          dimensions,
        );

        doc.text(text, absoluteX, absoluteY);
      });
    });

    doc.end();
    const docBuffer = await getStream.buffer(passThrough);
    return docBuffer;
  }

  private pxToPt(px: number) {
    return px;
  }

  private calculateRelativePosition(
    position: Position,
    resizedDimensions: Dimensions,
  ) {
    const relativeX = position.x / resizedDimensions.width;
    const relativeY = position.y / resizedDimensions.height;
    return {
      relativeX,
      relativeY,
    };
  }

  private calculateRelativeDimensions(
    dimensions: Dimensions,
    resizedDimensions: Dimensions,
  ) {
    const relativeWidth = dimensions.width / resizedDimensions.width;
    const relativeHeight = dimensions.height / resizedDimensions.height;
    return { relativeWidth, relativeHeight };
  }

  private calculateAbsolutePosition(
    relativeX: number,
    relativeY: number,
    pageDimensions: Dimensions,
  ) {
    const absoluteX = relativeX * pageDimensions.width;
    const absoluteY = relativeY * pageDimensions.height;
    return { absoluteX, absoluteY };
  }

  private calculateAbsoluteDimensions(
    relativeWidth: number,
    relativeHeight: number,
    pageDimensions: Dimensions,
  ) {
    const absoluteWidth = relativeWidth * pageDimensions.width;
    const absoluteHeight = relativeHeight * pageDimensions.height;
    return { absoluteWidth, absoluteHeight };
  }

  async buildPdfV2(options: PdfBuilderOptionsV2) {
    const pdfDoc = await PDFLibDocument.load(options.buffer);
    const sortedOptionPages = options.pages.sort((a, b) => a.no - b.no);
    const pages = pdfDoc.getPages();
    if (pages.length !== sortedOptionPages.length)
      throw new Error('Pages length mismatch');

    await Promise.all(
      pages.map(async (page, index) => {
        const dimensions = page.getSize();
        const { image_components, text_components, resized_dimensions } =
          sortedOptionPages[index];

        if (
          (!image_components || !image_components.length) &&
          (!text_components || !text_components.length)
        )
          return;
        if (!resized_dimensions)
          throw new Error('Resized dimensions are required');

        const imagePromises = image_components.map(async (image) => {
          const { absoluteX, absoluteY } = this.getPositions(
            image.position,
            dimensions,
            resized_dimensions,
          );
          const { absoluteHeight } = this.getDimensions(
            image.dimensions,
            dimensions,
            resized_dimensions,
          );

          const pdfImage = await this.getPdfImage(image.buffer, pdfDoc);
          const aspectRatio = pdfImage.width / pdfImage.height;
          const widthMaintainingAspect = absoluteHeight * aspectRatio;
          page.drawImage(pdfImage, {
            x: absoluteX,
            y: this.getYInverted(absoluteY, dimensions.height, absoluteHeight),
            height: absoluteHeight,
            width: widthMaintainingAspect,
          });
        });

        const textPromises = text_components.map(async (text) => {
          const { absoluteX, absoluteY } = this.getPositions(
            text.position,
            dimensions,
            resized_dimensions,
          );
          const size = this.pxToPt(text.font.size);
          const font = await this.getPdfFont(text.font.style, pdfDoc);
          page.drawText(text.value, {
            x: absoluteX,
            y: this.getYInverted(absoluteY, dimensions.height, size),
            size,
            lineHeight: this.getLineHeight(size),
            maxWidth: dimensions.width - absoluteX,
            font,
          });
        });

        await Promise.all([...imagePromises, ...textPromises]);
      }),
    );
    const pdfBuffer = await pdfDoc.save();
    return Buffer.from(pdfBuffer);
  }

  private fontStyleToStandardFont(style: string) {
    const standardFont = style as StandardFonts;
    return !Object.values(StandardFonts).includes(standardFont)
      ? StandardFonts.TimesRoman
      : standardFont;
  }

  private async getPdfFont(font: string, pdfDoc: PDFLibDocument) {
    const standardFont = this.fontStyleToStandardFont(font);
    const pdfFont = await pdfDoc.embedFont(standardFont);
    return pdfFont;
  }

  private async getPdfImage(imageBytes: Buffer, pdfDoc: PDFLibDocument) {
    const image = imageBytes.includes('PNG')
      ? await pdfDoc.embedPng(imageBytes)
      : await pdfDoc.embedJpg(imageBytes);
    return image;
  }

  private getYInverted(y: number, pageHeight: number, offset: number) {
    return pageHeight - (y + offset);
  }

  private getLineHeight(fontSize: number, multiplier = 1.5) {
    return fontSize * multiplier;
  }

  private getPositions(
    position: Position,
    dimensions: Dimensions,
    resizedDimensions: Dimensions,
  ) {
    const { relativeX, relativeY } = this.calculateRelativePosition(
      position,
      resizedDimensions,
    );
    const { absoluteX, absoluteY } = this.calculateAbsolutePosition(
      relativeX,
      relativeY,
      dimensions,
    );
    return { relativeX, relativeY, absoluteX, absoluteY };
  }

  private getDimensions(
    dimensions: Dimensions,
    pageDimensions: Dimensions,
    resizedDimensions: Dimensions,
  ) {
    const { relativeWidth, relativeHeight } = this.calculateRelativeDimensions(
      dimensions,
      resizedDimensions,
    );

    const { absoluteWidth, absoluteHeight } = this.calculateAbsoluteDimensions(
      relativeWidth,
      relativeHeight,
      pageDimensions,
    );
    return { relativeWidth, relativeHeight, absoluteWidth, absoluteHeight };
  }
}
