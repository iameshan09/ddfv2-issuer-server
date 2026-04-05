const getLastSegment = (url: string) => {
  return url.slice(url.lastIndexOf('/') + 1);
};

export { getLastSegment };
