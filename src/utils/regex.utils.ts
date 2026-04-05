const createCaseInsensitiveExactMatchRegex = (str: string) => {
  return new RegExp(str.trim(), 'i');
};

export { createCaseInsensitiveExactMatchRegex };
