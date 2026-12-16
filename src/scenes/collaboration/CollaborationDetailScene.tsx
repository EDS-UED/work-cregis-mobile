import { useTranslation } from 'react-i18next';
import type { StackScreenProps } from '@react-navigation/stack';

import { SceneCard } from '@/scenes/shared/SceneCard';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import type { CollaborationStackParamList } from '@/navigation/types';

type Props = StackScreenProps<CollaborationStackParamList, 'CollaborationDetail'>;

export type CollaborationDetailParams = CollaborationStackParamList['CollaborationDetail'];

export function CollaborationDetailScene({ route }: Props) {
  return <CollaborationDetailPage id={route.params.id} title={route.params.title} />;
}

/** 协作详情（Stack 页 / 并排主视图共用）。 */
export function CollaborationDetailPage({ id, title }: CollaborationDetailParams) {
  const { t } = useTranslation();

  return (
    <SceneScaffold title={t('scenes.detailTitle')} subtitle={title} showNavBack>
      <SceneCard title={id}>
        <SceneText variant="body">{t('scenes.detailMock')}</SceneText>
      </SceneCard>
    </SceneScaffold>
  );
}
