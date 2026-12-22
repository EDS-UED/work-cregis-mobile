import { useTranslation } from 'react-i18next';

import { EgAvatar } from '@/eds/button-glass';
import { EgItem, EgItemGroup } from '@/eds/item';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeMultiSignMember } from '@/store';
import { maskEmail } from '@/utils/maskEmail';

export function MultiSignMemberList({ members }: { members: HomeMultiSignMember[] }) {
  const { t } = useTranslation();
  const { mode } = useEdsTheme();

  return (
    <EgItemGroup mode={mode}>
      {members.map((member, index) => (
        <EgItem
          key={member.email}
          mode={mode}
          label={member.name}
          subLabel={maskEmail(member.email)}
          icon={
            <EgAvatar
              name={member.name}
              size="sm"
              colorIndex={member.colorIndex}
              accessibilityLabel={member.name}
            />
          }
          value={member.joined ? t('home.multiSignJoined') : t('home.multiSignWaitingJoin')}
          showChevron={false}
          showDivider={index < members.length - 1}
        />
      ))}
    </EgItemGroup>
  );
}
