import PDFKitFont from 'src/common/enums/pdfkit.fonts.enum';

const isValidPDFKitFont = (value: any): value is PDFKitFont => {
  return Object.values(PDFKitFont).includes(value);
};

export { isValidPDFKitFont };
