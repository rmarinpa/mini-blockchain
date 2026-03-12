import type { Block } from '../types';
import { BlockCard } from './BlockCard';

interface Props {
  chain: Block[];
}

export function BlockChain({ chain }: Props) {
  return (
    <div className="flex items-center gap-0 overflow-x-auto pb-4">
      {chain.map((block, index) => (
        <div key={block.index} className="flex items-center shrink-0">
          {index > 0 && (
            <span className="text-sky-400 text-xl px-2">→</span>
          )}
          <BlockCard block={block} isLatest={index === chain.length - 1} />
        </div>
      ))}
    </div>
  );
}
