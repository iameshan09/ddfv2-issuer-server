interface CustomEvmTransaction {
  hash: string;
  block_timestamp: number;
  from_address: string;
  to_address?: string | null;
}

export default CustomEvmTransaction;
