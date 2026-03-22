import clumsyBanner from '../assets/clumsy_dungeon/Gemini_Generated_Image_3q7k6p3q7k6p3q7k.png';
import clumsyIcon from '../assets/clumsy_dungeon/clumsy-icon.png';

export type ServerStatusLevel = 'ok' | 'warn' | 'error';

export interface ServerStatus {
  level: ServerStatusLevel;
  message: string;
  messageVi?: string;
  detail: string;
  detailVi?: string;
}

export interface SysReq {
  os: string;
  cpu: string;
  ram: string;
  gpu: string;
  storage: string;
}

export interface PatchNote {
  version: string;
  date: string;
  changes: string[];
}

export interface StoreItem {
  id: number;
  name: string;
  category: string;
  price: number;
  rarity: string;
  rarityColor: string;
  image: string;
  badge: string | null;
}

export interface NewsItem {
  id: number;
  tag: string;
  tagColor: string;
  title: string;
  excerpt: string;
  date: string;
  image: string;
  featured: boolean;
  body: string;
}

export interface GameData {
  id: string;
  name: string;
  accent: string;
  banner: string;
  icon?: string;
  desc: string;
  descEn?: string;
  state: 'buy' | 'install' | 'play';
  price: number;
  version: string;
  serverStatus: ServerStatus;
  sysreq: { min: SysReq; rec: SysReq; downloadSize: string };
  patchNotes: PatchNote[];
  news: NewsItem[];
  storeItems: StoreItem[];
}

export const GAMES: GameData[] = [
  {
    id: 'arch',
    name: 'Clumsy Dungeon',
    accent: '#ef4444',
    banner: clumsyBanner,
    icon: clumsyIcon,
    desc: 'Khám phá thế giới hoang sơ, xây dựng căn cứ và thuần hóa những sinh vật tiền sử hùng mạnh.',
    descEn: 'Explore a savage world, build your base, and tame powerful prehistoric creatures in this 3D co-op physics dungeon crawler.',
    state: 'install',
    price: 0,
    version: '1.2.0',
    serverStatus: { level: 'ok', message: 'All systems operational', messageVi: 'Tất cả hệ thống hoạt động', detail: 'Login, matchmaking, and game servers are running normally.', detailVi: 'Máy chủ đăng nhập, ghép trận và game đang hoạt động bình thường.' },
    sysreq: {
      min: { os: 'Windows 10 64-bit', cpu: 'Intel Core i5-8400', ram: '8 GB', gpu: 'NVIDIA GTX 1060 6GB', storage: '40 GB SSD' },
      rec: { os: 'Windows 11 64-bit', cpu: 'Intel Core i7-10700K', ram: '16 GB', gpu: 'NVIDIA RTX 3070', storage: '40 GB NVMe SSD' },
      downloadSize: '38.2 GB',
    },
    patchNotes: [
      { version: '1.2.0', date: 'Mar 20, 2026', changes: ['Added Ashen Wastes biome with 12 new creatures', 'Completely reworked creature AI — pack hunting, scent tracking', 'New Obsidian-tier crafting recipes (40+ items)', 'Two new base-building modules added', 'Reworked temperature system with dynamic weather effects'] },
      { version: '1.1.9', date: 'Mar 10, 2026', changes: ['Fixed crash on load for AMD RX 6000/7000 series GPUs', 'Patched inventory duplication exploit via rapid container transfer', 'Minor UI fixes in crafting menu'] },
      { version: '1.1.8', date: 'Mar 5, 2026', changes: ['Reduced multiplayer desync by ~80% with new interpolation system', 'Host migration now works seamlessly on disconnect', 'Fixed rubber-banding on high-latency connections'] },
      { version: '1.1.7', date: 'Feb 22, 2026', changes: ['Patched boss taming exploit', 'Affected saves auto-corrected; players compensated with 500 NT credits', 'Improved save integrity checks'] },
    ],
    news: [
      { id: 1, tag: 'Update', tagColor: '#22c55e', title: 'Patch 1.2.0 — New Biome & Creature Overhaul', excerpt: 'The Ashen Wastes biome arrives with 12 new creatures, reworked AI behavior, and a complete visual overhaul.', date: 'Mar 20, 2026', image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=800', featured: true, body: 'The long-awaited Patch 1.2.0 has arrived, bringing one of the largest content drops in ARCHSURVIVAL history.\n\nThe Ashen Wastes is a new biome spanning the northern territories — a scorched, volcanic landscape filled with geysers, obsidian formations, and 12 brand-new creatures including the Magma Stalker and the Cinder Drake.\n\nCreature AI has been completely reworked. Predators now coordinate in packs, track player scent, and retreat when injured.\n\nAdditional changes include new crafting recipes for Obsidian-tier gear, two new base-building modules, and a reworked temperature system.' },
      { id: 2, tag: 'Event', tagColor: '#f59e0b', title: 'Spring Survival Challenge — Win Exclusive Skins', excerpt: 'Compete in the limited-time survival challenge and earn exclusive cosmetics.', date: 'Mar 18, 2026', image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=600', featured: false, body: 'The Spring Survival Challenge runs from March 20 to April 5, 2026.\n\nTop 100 survivors each week earn the exclusive Verdant Warden skin set. The overall top 10 receive the legendary Springtide Champion title.' },
      { id: 3, tag: 'Dev Blog', tagColor: '#8b5cf6', title: 'Behind the Scenes: Crafting the New Sound Engine', excerpt: 'Our audio team shares how they rebuilt the entire sound system from scratch.', date: 'Mar 15, 2026', image: 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?q=80&w=600', featured: false, body: 'When we started development on Patch 1.2.0, we knew the audio system needed a complete overhaul.\n\nWe rebuilt the sound engine from scratch using a new spatial audio framework. Every sound now has a physical propagation model.' },
      { id: 4, tag: 'Hotfix', tagColor: '#ef4444', title: 'Hotfix 1.1.9 — Critical Stability Fixes', excerpt: 'Addresses crash on load for AMD GPUs and fixes inventory duplication exploit.', date: 'Mar 10, 2026', image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=600', featured: false, body: 'Hotfix 1.1.9 addresses two critical issues reported by the community.\n\nFix 1 — AMD GPU Crash on Load: A shader compilation bug was causing crashes on startup for AMD RX 6000 and RX 7000 series GPUs.\n\nFix 2 — Inventory Duplication Exploit: A timing exploit allowed players to duplicate items by rapidly transferring between storage containers during a save event.' },
      { id: 5, tag: 'Update', tagColor: '#22c55e', title: 'Patch 1.1.8 — Multiplayer Sync Improvements', excerpt: 'Reduced desync issues in co-op sessions by 80%. Host migration now works seamlessly.', date: 'Mar 5, 2026', image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=600', featured: false, body: 'Patch 1.1.8 focuses entirely on multiplayer stability.\n\nDesync reduction: The new interpolation system reduces visible desync by approximately 80% in testing.' },
      { id: 6, tag: 'Event', tagColor: '#f59e0b', title: 'Double XP Weekend — March 28–30', excerpt: 'All experience gains doubled this weekend. Stack your buffs and level up fast.', date: 'Mar 3, 2026', image: 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?q=80&w=600', featured: false, body: 'This weekend only — all XP gains are doubled across every activity from Friday March 28 at 00:00 UTC to Sunday March 30 at 23:59 UTC.' },
      { id: 7, tag: 'Dev Blog', tagColor: '#8b5cf6', title: 'Roadmap Q2 2026 — What\'s Coming Next', excerpt: 'Base raids, underwater zones, and a full companion system are on the horizon.', date: 'Feb 28, 2026', image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=600', featured: false, body: 'We\'re sharing our Q2 2026 roadmap today.\n\nBase Raids (Patch 1.3.0 — May 2026): Structured PvE raid events where waves of enemies assault player bases.' },
      { id: 8, tag: 'Hotfix', tagColor: '#ef4444', title: 'Hotfix 1.1.7 — Taming Exploit Patched', excerpt: 'Fixed an exploit allowing players to tame bosses. Affected saves have been corrected.', date: 'Feb 22, 2026', image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=600', featured: false, body: 'A critical exploit was discovered that allowed players to apply taming mechanics to boss-tier creatures.\n\nAll saves containing tamed boss creatures have been automatically corrected.' },
    ],
    storeItems: [
      { id: 1, name: 'Inferno Armor Set', category: 'Skin', price: 1200, rarity: 'Legendary', rarityColor: '#f59e0b', image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=400', badge: 'HOT' },
      { id: 2, name: 'Shadow Wolf Mount', category: 'Mount', price: 800, rarity: 'Epic', rarityColor: '#8b5cf6', image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=400', badge: 'NEW' },
      { id: 3, name: 'Neon Blade Skin', category: 'Weapon', price: 500, rarity: 'Rare', rarityColor: '#3b82f6', image: 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?q=80&w=400', badge: null },
      { id: 4, name: 'Starter Pack Bundle', category: 'Bundle', price: 2000, rarity: 'Legendary', rarityColor: '#f59e0b', image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=400', badge: 'SALE' },
      { id: 5, name: 'Crystal Wings Glider', category: 'Glider', price: 650, rarity: 'Epic', rarityColor: '#8b5cf6', image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=400', badge: null },
      { id: 6, name: 'Phantom Cloak', category: 'Skin', price: 400, rarity: 'Rare', rarityColor: '#3b82f6', image: 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?q=80&w=400', badge: null },
      { id: 7, name: 'Dragon Egg Pet', category: 'Pet', price: 900, rarity: 'Epic', rarityColor: '#8b5cf6', image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=400', badge: 'NEW' },
      { id: 8, name: 'Obsidian Fortress Blueprint', category: 'Blueprint', price: 300, rarity: 'Common', rarityColor: '#6b7280', image: 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?q=80&w=400', badge: null },
    ],
  },
  {
    id: 'valley',
    name: 'ELDRITCH VALLEY',
    accent: '#8b5cf6',
    banner: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=1200',
    desc: 'Đối mặt với những nỗi kinh hoàng cổ xưa trong thung lũng bị nguyền rủa. Bạn có đủ dũng cảm?',
    descEn: 'Face ancient horrors lurking in a cursed valley. Unravel dark mysteries and survive the eldritch nightmare.',
    state: 'buy',
    price: 299000,
    version: '2.0.3',
    serverStatus: { level: 'warn', message: 'Scheduled maintenance', messageVi: 'Bảo trì theo lịch', detail: 'Season 2 archive servers will be offline Mar 23, 02:00–06:00 UTC for maintenance.', detailVi: 'Máy chủ lưu trữ Season 2 sẽ offline ngày 23/3, 02:00–06:00 UTC để bảo trì.' },
    sysreq: {
      min: { os: 'Windows 10 64-bit', cpu: 'Intel Core i5-9600K', ram: '12 GB', gpu: 'NVIDIA GTX 1070', storage: '30 GB SSD' },
      rec: { os: 'Windows 11 64-bit', cpu: 'Intel Core i9-11900K', ram: '32 GB', gpu: 'NVIDIA RTX 3080', storage: '30 GB NVMe SSD' },
      downloadSize: '27.5 GB',
    },
    patchNotes: [
      { version: '2.0.3', date: 'Mar 8, 2026', changes: ['Sanity drain rate reduced by 30% in archives', 'Minimum sanity threshold before hallucinations raised to 35%', 'Fixed 3 softlock scenarios in hallucination states', 'Lantern of Clarity now correctly restores sanity'] },
      { version: '2.0.0', date: 'Mar 19, 2026', changes: ['Season 2 — The Cursed Archives launched', '8 new dungeon floors with unique boss encounters', '40 lore fragments to collect for true ending', "New rewards: Archivist's Robes, Tome of Whispers, Cursed Lantern"] },
      { version: '1.9.0', date: 'Feb 25, 2026', changes: ['Companion Spirits system introduced', '12 discoverable spirits with unique passive abilities', 'Spirit upgrade system using essence from archives'] },
    ],
    news: [
      { id: 1, tag: 'Update', tagColor: '#8b5cf6', title: 'Season 2 — The Cursed Archives', excerpt: 'Descend into the forbidden archives beneath the valley. New lore, new horrors, new rewards.', date: 'Mar 19, 2026', image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=800', featured: true, body: "Season 2 of Eldritch Valley launches today with the Cursed Archives expansion.\n\nThe forbidden archives beneath the valley have been unsealed. Explore 8 new dungeon floors filled with ancient traps, eldritch puzzles, and boss encounters unlike anything in Season 1.\n\nNew rewards include the Archivist's Robes (legendary cosmetic), the Tome of Whispers (new ability), and the Cursed Lantern." },
      { id: 2, tag: 'Event', tagColor: '#f59e0b', title: 'Blood Moon Festival — Limited Cosmetics', excerpt: 'The Blood Moon rises. Earn exclusive festival cosmetics through special nightly events.', date: 'Mar 16, 2026', image: 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?q=80&w=600', featured: false, body: 'The Blood Moon Festival runs every night from 10 PM to 2 AM server time throughout March.\n\nHighlight rewards: the Crimson Specter skin, the Blood Moon Banner, and the Haunted Familiar pet.' },
      { id: 3, tag: 'Dev Blog', tagColor: '#8b5cf6', title: 'Designing Fear: Our Horror Philosophy', excerpt: "The lead designer shares the principles behind Eldritch Valley's unique brand of dread.", date: 'Mar 12, 2026', image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=600', featured: false, body: 'Horror in games is hard to get right. Jump scares are cheap. Darkness alone isn\'t scary. True dread comes from the unknown.\n\nOur design philosophy centers on three pillars: uncertainty, consequence, and atmosphere.' },
      { id: 4, tag: 'Hotfix', tagColor: '#ef4444', title: 'Hotfix 2.0.3 — Sanity System Rebalance', excerpt: 'Sanity drain rates adjusted. Several sanity-related softlocks have been fixed.', date: 'Mar 8, 2026', image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=600', featured: false, body: "Following community feedback on Season 2 launch, we've rebalanced the sanity drain system.\n\nSanity now drains 30% slower in the archives. Fixed three softlock scenarios where players could become permanently trapped in hallucination states." },
      { id: 5, tag: 'Update', tagColor: '#8b5cf6', title: 'Patch 1.9.0 — Companion Spirits System', excerpt: 'Bind spirits to your soul and gain unique passive abilities. 12 spirits to discover.', date: 'Feb 25, 2026', image: 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?q=80&w=600', featured: false, body: 'Patch 1.9.0 introduces the Companion Spirits system — a new progression layer where players bind defeated spirits to their soul.\n\nEach of the 12 discoverable spirits grants a unique passive ability.' },
    ],
    storeItems: [
      { id: 1, name: "Archivist's Robes", category: 'Skin', price: 1400, rarity: 'Legendary', rarityColor: '#f59e0b', image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=400', badge: 'NEW' },
      { id: 2, name: 'Crimson Specter Skin', category: 'Skin', price: 600, rarity: 'Epic', rarityColor: '#8b5cf6', image: 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?q=80&w=400', badge: null },
      { id: 3, name: 'Haunted Familiar Pet', category: 'Pet', price: 750, rarity: 'Epic', rarityColor: '#8b5cf6', image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=400', badge: 'HOT' },
      { id: 4, name: 'Season 2 Bundle', category: 'Bundle', price: 2500, rarity: 'Legendary', rarityColor: '#f59e0b', image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=400', badge: 'SALE' },
      { id: 5, name: 'Cursed Lantern', category: 'Weapon', price: 450, rarity: 'Rare', rarityColor: '#3b82f6', image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=400', badge: null },
      { id: 6, name: 'Blood Moon Banner', category: 'Blueprint', price: 200, rarity: 'Common', rarityColor: '#6b7280', image: 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?q=80&w=400', badge: null },
    ],
  },
];
