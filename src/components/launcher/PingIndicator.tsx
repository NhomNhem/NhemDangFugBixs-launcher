import { getPingColour } from '../../lib/utils';

interface PingIndicatorProps {
  pingMs: number | null;
  serverName: string;
}

const colourMap = {
  green: 'text-green-400',
  yellow: 'text-yellow-400',
  red: 'text-red-400',
};

export function PingIndicator({ pingMs, serverName }: PingIndicatorProps) {
  const colourClass = pingMs !== null ? colourMap[getPingColour(pingMs)] : 'text-gray-400';
  const label = pingMs !== null ? `${pingMs}ms` : 'N/A';

  return (
    <div className="flex items-center gap-1 text-sm">
      <span className="text-gray-400">{serverName}:</span>
      <span className={colourClass}>{label}</span>
    </div>
  );
}
