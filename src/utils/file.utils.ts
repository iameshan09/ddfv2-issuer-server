function getFileExtensionFromOriginalName(originalName: string) {
  return originalName.split('.').pop();
}

export { getFileExtensionFromOriginalName };
