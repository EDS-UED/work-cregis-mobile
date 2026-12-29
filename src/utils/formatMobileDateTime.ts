function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** 业务展示 · 日历日 `yyyy/MM/dd`（月日零填充）。 */
export function formatMobileDateYmd(year: number, month: number, day: number): string {
  return `${year}/${pad2(month)}/${pad2(day)}`;
}

const YMD = /^(\d{4})[./-](\d{1,2})[./-](\d{1,2})$/;
const YMD_TIME = /^(\d{4})[./-](\d{1,2})[./-](\d{1,2})\s+(.+)$/;

/**
 * 将 ISO / 点号 / 横线等存储形态规范为 Mobile 展示日 `yyyy/MM/dd`。
 * 无法解析时原样返回。
 */
export function formatMobileDate(value: string): string {
  const trimmed = value.trim();
  const withTime = YMD_TIME.exec(trimmed);
  if (withTime) {
    return formatMobileDateYmd(
      Number(withTime[1]),
      Number(withTime[2]),
      Number(withTime[3]),
    );
  }
  const dateOnly = YMD.exec(trimmed);
  if (dateOnly) {
    return formatMobileDateYmd(
      Number(dateOnly[1]),
      Number(dateOnly[2]),
      Number(dateOnly[3]),
    );
  }
  return trimmed;
}

/** 日历日 + 保留原时分秒 · 日期段为 `yyyy/MM/dd`。 */
export function formatMobileDateTime(value: string): string {
  const trimmed = value.trim();
  const match = YMD_TIME.exec(trimmed);
  if (!match) {
    return formatMobileDate(trimmed);
  }
  const date = formatMobileDateYmd(Number(match[1]), Number(match[2]), Number(match[3]));
  return `${date} ${match[4]}`;
}

const YMD_IN_TEXT = /\b(\d{4})[./-](\d{1,2})[./-](\d{1,2})\b/g;

/** 正文里的完整日历日统一成 `yyyy/MM/dd`。 */
export function formatMobileDatesInText(value: string): string {
  return value.replace(YMD_IN_TEXT, (_match, year, month, day) =>
    formatMobileDateYmd(Number(year), Number(month), Number(day)),
  );
}

const MD_HM_SLASH = /^(\d{1,2})\/(\d{1,2})\s+(\d{1,2}:\d{2})(?::\d{2})?$/;
const MD_HM_DASH = /^(\d{1,2})-(\d{1,2})\s+(\d{1,2}:\d{2})(?::\d{2})?$/;
const YMD_HM =
  /^(\d{4})[./-](\d{1,2})[./-](\d{1,2})\s+(\d{1,2}:\d{2})(?::\d{2})?$/;

const HM_ONLY = /^(\d{1,2}:\d{2})(?::\d{2})?$/;

function sliceMobileListHm(timePart: string): string {
  const match = HM_ONLY.exec(timePart.trim());
  if (match) {
    return match[1]!;
  }
  return timePart.trim().slice(0, 5);
}

/** 列表行时刻 · 仅 `HH:mm`（无日期 · 无秒）。 */
export function formatMobileListHm(value: string): string {
  const trimmed = value.trim();
  const slashOnly = MD_HM_SLASH.exec(trimmed);
  if (slashOnly) {
    return sliceMobileListHm(slashOnly[3]!);
  }
  const dashOnly = MD_HM_DASH.exec(trimmed);
  if (dashOnly) {
    return sliceMobileListHm(dashOnly[3]!);
  }
  const full = YMD_HM.exec(trimmed);
  if (full) {
    return sliceMobileListHm(full[4]!);
  }
  const match = YMD_TIME.exec(trimmed);
  if (match) {
    return sliceMobileListHm(match[4]!);
  }
  if (HM_ONLY.test(trimmed)) {
    return sliceMobileListHm(trimmed);
  }
  return trimmed;
}

/** 列表行短时刻 · `MM/dd HH:mm`（月日斜杠 · 无年 · 无秒）。 */
export function formatMobileListMdHm(value: string): string {
  const trimmed = value.trim();
  const slashOnly = MD_HM_SLASH.exec(trimmed);
  if (slashOnly) {
    return `${pad2(Number(slashOnly[1]))}/${pad2(Number(slashOnly[2]))} ${slashOnly[3]}`;
  }
  const dashOnly = MD_HM_DASH.exec(trimmed);
  if (dashOnly) {
    return `${pad2(Number(dashOnly[1]))}/${pad2(Number(dashOnly[2]))} ${dashOnly[3]}`;
  }
  const full = YMD_HM.exec(trimmed);
  if (full) {
    return `${pad2(Number(full[2]))}/${pad2(Number(full[3]))} ${full[4]}`;
  }
  const match = YMD_TIME.exec(trimmed);
  if (match) {
    return `${pad2(Number(match[2]))}/${pad2(Number(match[3]))} ${match[4].slice(0, 5)}`;
  }
  return trimmed;
}