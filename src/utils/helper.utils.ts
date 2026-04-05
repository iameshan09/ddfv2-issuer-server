import { v4 as uuidv4 } from 'uuid';

function getFileExtension(filename: string): string {
  if (!filename) return '';
  const basename = filename.split('/').pop() || '';
  const parts = basename.split('.');
  if (parts.length <= 1) return '';
  return parts.pop()!.toLowerCase();
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function escapeRegex(text: string) {
  return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
}

const generateRandomV4 = () => uuidv4();

const unescapeNewlines = (value: string) => {
  return value.replace(/\\n/g, '\n');
};

export {
  getFileExtension,
  delay,
  escapeRegex,
  generateRandomV4,
  unescapeNewlines,
};
