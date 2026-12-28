import type { TeamMemberListBucket } from '@/scenes/team/detail/teamMemberListSections';

export type TeamMemberRowId = string;

export type TeamMemberTag =
  | 'owner'
  | 'self'
  | 'pending'
  | 'disabled'
  | 'removed'
  | null;

export type TeamMemberRow = {
  id: TeamMemberRowId;
  name: string;
  email: string;
  bucket: TeamMemberListBucket;
  tags: Exclude<TeamMemberTag, null>[];
  colorIndex: number;
  active: boolean;
};

/**
 * 列表自上而下前 7 行 · Figma `web3-avatar-N` → 调色盘下标 `N - 1`。
 * @see eds-mobile `formatAvatarPaletteName`
 */
export const TEAM_MEMBER_DISPLAY_AVATAR_COLORS: readonly number[] = [
  6, 18, 16, 0, 1, 9, 13,
];

/** 第 8 行起 · 0…19 打散（确定性）。 */
const TEAM_MEMBER_AVATAR_TAIL: readonly number[] = [
  13, 18, 4, 11, 0, 16, 9, 3, 6, 8, 12, 5, 15, 3, 8, 1, 15, 12, 6, 5, 19,
];

/** 按屏上自上而下序号取头像色。 */
export function teamMemberDisplayColorIndex(visualIndex: number, fallback = 0): number {
  if (visualIndex < TEAM_MEMBER_DISPLAY_AVATAR_COLORS.length) {
    return TEAM_MEMBER_DISPLAY_AVATAR_COLORS[visualIndex] ?? fallback;
  }
  const tailIndex = visualIndex - TEAM_MEMBER_DISPLAY_AVATAR_COLORS.length;
  return TEAM_MEMBER_AVATAR_TAIL[tailIndex] ?? (visualIndex * 7 + 3) % 20;
}

/** 团队 Mock 人名池 · 28 条（成员 / 地址簿等复用）。 */
export const TEAM_MEMBER_NAME_POOL: readonly string[] = [
  'Alex Mah.',
  'Cooper',
  '荀彧',
  '大锤',
  '布丸',
  '孟获',
  'Lena Zhou',
  'Ethan Park',
  '陈星河',
  'Morgan Lee',
  '高原',
  '苏眠',
  'Noah Webb',
  '顾清欢',
  'Jamie Fox',
  '林霁',
  'Riley Chen',
  '霍言',
  'Taylor Wu',
  '白微',
  'Jordan Kim',
  '夏知遥',
  'Casey Lin',
  '方予安',
  'Drew Patel',
  '沈念',
  'Quinn Hart',
  '唐粟',
  'Vera Song',
];

/** Mock 分组 · 创建人 1 · 待加入 2 · 管理员 2 · 普通成员 8（含禁用/已移除）· 其他角色 2 · 其他人 13。 */
function memberBucketAt(index: number): TeamMemberListBucket {
  if (index === 0) return 'creator';
  if (index === 1 || index === 2) return 'admin';
  if (index === 5 || index === 17) return 'pending';
  if ([3, 4, 6, 7, 8, 9, 10, 13].includes(index)) return 'regular';
  if (index === 11 || index === 12) return 'otherRole';
  return 'other';
}

function memberTagsAt(index: number): Exclude<TeamMemberTag, null>[] {
  if (index === 0) return ['owner', 'self'];
  if (index === 5 || index === 17) return ['pending'];
  if (index === 9) return ['disabled'];
  if (index === 13) return ['removed'];
  return [];
}

function memberActiveAt(index: number, tags: Exclude<TeamMemberTag, null>[]): boolean {
  if (tags.includes('disabled') || tags.includes('removed') || tags.includes('pending')) {
    return false;
  }
  return index % 4 !== 2;
}

/** 中文等无 ASCII 本地段 · 罗马字邮箱（与成员管理 / 审批进度脱敏首字母一致）。 */
const TEAM_MEMBER_EMAIL_LOCAL_BY_NAME: Readonly<Record<string, string>> = {
  荀彧: 'xunyu',
  大锤: 'dachui',
  布丸: 'buwan',
  孟获: 'menghuo',
  陈星河: 'chenxinghe',
  高原: 'gaoyuan',
  苏眠: 'sumian',
  顾清欢: 'guqinghuan',
  林霁: 'linji',
  霍言: 'huoyan',
  白微: 'baiwei',
  夏知遥: 'xiazhy',
  方予安: 'fangyuan',
  沈念: 'shennian',
  唐粟: 'tangsui',
};

const TEAM_MEMBER_EMAIL_DOMAINS = [
  'x.com',
  'qq.com',
  '163.com',
  'gmail.com',
  'hotmail.com',
  'yandex.com',
] as const;

function memberEmailAt(index: number, name: string): string {
  const trimmedName = name.trim();
  const domain = TEAM_MEMBER_EMAIL_DOMAINS[index % TEAM_MEMBER_EMAIL_DOMAINS.length];
  const mappedLocal = TEAM_MEMBER_EMAIL_LOCAL_BY_NAME[trimmedName];
  if (mappedLocal) {
    return `${mappedLocal}@${domain}`;
  }
  const slug = trimmedName
    .toLowerCase()
    .replace(/[^\w]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .replace(/\.+/g, '.');
  if (slug.length > 0) {
    return `${slug}.${index}@${domain}`;
  }
  const prefix = String.fromCharCode(97 + (index % 26));
  return `${prefix}user${index}@${domain}`;
}

export function teamMemberListVisualIndex(row: TeamMemberRow): number {
  const index = TEAM_MEMBER_ROWS.findIndex((entry) => entry.id === row.id);
  return index >= 0 ? index : 0;
}

/** 与成员管理列表 `MemberAvatarLead` 同色规则。 */
export function teamMemberAvatarColorIndex(row: TeamMemberRow): number {
  return teamMemberDisplayColorIndex(teamMemberListVisualIndex(row), row.colorIndex);
}

export function findTeamMemberRow(query: {
  email?: string;
  name?: string;
}): TeamMemberRow | undefined {
  const email = query.email?.trim().toLowerCase();
  if (email) {
    const byEmail = TEAM_MEMBER_ROWS.find(
      (row) => row.email.trim().toLowerCase() === email,
    );
    if (byEmail) return byEmail;
  }
  const name = query.name?.trim();
  if (name) {
    return TEAM_MEMBER_ROWS.find((row) => row.name.trim() === name);
  }
  return undefined;
}

export const TEAM_MEMBER_ROWS: TeamMemberRow[] = TEAM_MEMBER_NAME_POOL.map((name, index) => {
  const tags = memberTagsAt(index);
  return {
    id: `member-${String(index + 1).padStart(2, '0')}`,
    name,
    email: memberEmailAt(index, name),
    bucket: memberBucketAt(index),
    tags,
    colorIndex: teamMemberDisplayColorIndex(index),
    active: memberActiveAt(index, tags),
  };
});