import { openUrl } from '@tauri-apps/plugin-opener';
import { formatDate } from '../../lib/utils';
import type { NewsItem } from '../../types/news';

interface NewsCardProps {
  item: NewsItem;
}

export function NewsCard({ item }: NewsCardProps) {
  const handleClick = () => {
    openUrl(item.articleUrl);
  };

  return (
    <button
      onClick={handleClick}
      className="flex flex-col gap-2 bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition-colors text-left w-full"
    >
      <img
        src={item.thumbnailUrl}
        alt={item.title}
        className="w-full h-32 object-cover"
      />
      <div className="px-3 pb-3 flex flex-col gap-1">
        <p className="text-sm font-semibold text-white line-clamp-2">{item.title}</p>
        <span className="text-xs text-gray-400">{formatDate(item.publishedAt)}</span>
      </div>
    </button>
  );
}
