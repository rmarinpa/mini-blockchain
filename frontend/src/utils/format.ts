export function truncateHash(hash: string, chars = 8): string {
  return `${hash.slice(0, chars)}...${hash.slice(-chars)}`;
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString();
}
