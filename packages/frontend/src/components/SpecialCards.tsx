import { Tooltip, Badge } from 'antd';
import { ThunderboltOutlined, SafetyOutlined, UserSwitchOutlined } from '@ant-design/icons';
import { SpecialCard } from '../types';

interface SpecialCardsProps {
  usedDoubleCard: boolean;
  usedPassCard: boolean;
  usedFollowCard: boolean;
  selectedCard?: SpecialCard;
  onSelect?: (card: SpecialCard | undefined) => void;
  readonly?: boolean;
}

interface CardConfig {
  key: SpecialCard;
  icon: React.ReactNode;
  label: string;
  description: string;
  colorClass: string;
}

const CARDS: CardConfig[] = [
  {
    key: 'DOUBLE',
    icon: <ThunderboltOutlined style={{ fontSize: 22 }} />,
    label: '⚡ Dobro',
    description: 'Acertou? Ganha o dobro de pontos. Errou? Perde o dobro (pode ficar negativo).',
    colorClass: 'special-card-double',
  },
  {
    key: 'PASS',
    icon: <SafetyOutlined style={{ fontSize: 22 }} />,
    label: '🛡️ Passar',
    description: 'Garante +1 ponto independente do resultado da partida.',
    colorClass: 'special-card-pass',
  },
  {
    key: 'FOLLOW',
    icon: <UserSwitchOutlined style={{ fontSize: 22 }} />,
    label: '👥 Acompanhar',
    description: 'Copia o resultado de outro apostador do grupo. Você ganha/perde o que ele ganhar/perder.',
    colorClass: 'special-card-follow',
  },
];

const usedMap: Record<SpecialCard, keyof SpecialCardsProps> = {
  DOUBLE: 'usedDoubleCard',
  PASS: 'usedPassCard',
  FOLLOW: 'usedFollowCard',
};

const SpecialCards = ({
  usedDoubleCard,
  usedPassCard,
  usedFollowCard,
  selectedCard,
  onSelect,
  readonly = false,
}: SpecialCardsProps) => {
  const usedState = { usedDoubleCard, usedPassCard, usedFollowCard };

  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      {CARDS.map((card) => {
        const isUsed = !!usedState[usedMap[card.key]];
        const isSelected = selectedCard === card.key;

        return (
          <Tooltip key={card.key} title={isUsed ? 'Carta já utilizada neste bolão' : card.description}>
            <Badge count={isUsed ? '✓ Usada' : 0} color="gray" offset={[-8, 8]}>
              <div
                className={`${card.colorClass} ${isUsed ? 'card-used' : ''}`}
                onClick={() => {
                  if (!readonly && !isUsed && onSelect) {
                    onSelect(isSelected ? undefined : card.key);
                  }
                }}
                style={{
                  padding: '12px 18px',
                  borderRadius: 12,
                  cursor: !readonly && !isUsed ? 'pointer' : 'default',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontWeight: 600,
                  fontSize: 14,
                  boxShadow: isSelected ? '0 0 0 3px #006633' : '0 2px 8px rgba(0,0,0,0.12)',
                  transition: 'all 0.2s',
                  minWidth: 130,
                  userSelect: 'none',
                }}
              >
                {card.icon}
                {card.label}
              </div>
            </Badge>
          </Tooltip>
        );
      })}
    </div>
  );
};

export default SpecialCards;
