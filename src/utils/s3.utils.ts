const getKeyFromS3Url = (url: string) => {
  const path = url.split('?')[0]; // Remove query parameters
  return path.slice(path.lastIndexOf('/') + 1);
};

const getS3ObjectPublicUrl = (
  bucket: string,
  key: string,
  region: string,
): string => {
  return `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
};

export { getKeyFromS3Url, getS3ObjectPublicUrl };
