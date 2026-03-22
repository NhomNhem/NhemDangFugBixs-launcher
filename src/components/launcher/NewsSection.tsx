import { useNews } from '../../hooks/useNews';
import { ErrorMessage } from '../common/ErrorMessage';
import { NewsCard } from './NewsCard';

interface NewsSectionProps {
  gameId?: string;
}

function NewsSkeleton() {
  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden animate-pulse">
      <div className="w-full h-32 bg-gray-700" />
      <div className="px-3 pb-3 flex flex-col gap-2 mt-2">
        <div className="h-4 bg-gray-700 rounded w-3/4" />
        <div className="h-3 bg-gray-700 rounded w-1/3" />
      </div>
    </div>
  );
}

export function NewsSection({ gameId }: NewsSectionProps) {
  const { news, isLoading, error } = useNews(gameId);

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-3">
        <NewsSkeleton />
        <NewsSkeleton />
        <NewsSkeleton />
      </div>
    );
  }

  if (error) {
    return <ErrorMessage messageKey="network" />;
  }

  return (
    <div className="grid grid-cols-3 gap-3">
      {news.map((item) => (
        <NewsCard key={item.id} item={item} />
      ))}
    </div>
  );
}
