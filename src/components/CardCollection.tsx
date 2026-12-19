import React from 'react';
import { CardData, ExperiencePhase } from '../data/cards';
import { CardSlotAnim, CollectibleCard } from './CollectibleCard';

interface CardCollectionProps {
  cards: CardData[];
  phase: ExperiencePhase;
  slotsRef: React.MutableRefObject<React.MutableRefObject<CardSlotAnim>[]>;
  baseScale: number;
  onCardClick?: (card: CardData) => void;
}

export const CardCollection: React.FC<CardCollectionProps> = React.memo(({
  cards,
  phase,
  slotsRef,
  baseScale,
  onCardClick,
}) => {
  return (
    <group>
      {cards.map((card, i) => (
        <CollectibleCard
          key={card.id}
          card={card}
          index={i}
          phase={phase}
          slotRef={slotsRef.current[i]}
          baseScale={baseScale}
          onSelect={onCardClick}
        />
      ))}
    </group>
  );
});
CardCollection.displayName = 'CardCollection';
