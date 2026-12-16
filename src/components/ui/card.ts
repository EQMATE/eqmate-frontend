import { cn } from '../../utils/cn'

/**
 * Card surface variants (class helper, so any element — article, Link, li — can be a card):
 * glass:    white 30 % + 2 px white border + 2 px blur (`1:2196`); used by state cards.
 * elevated: white 85 % + neumorphic shadow (`1:2264`, equipment card).
 * frosted:  white 75 % + neumorphic shadow (`1:2345`, review-request cards).
 * solid:    white + 3 px #CDD1FA border (`1:460`, pickup card).
 * tinted:   lavender gradient + soft shadow (`1:522`, return-queue card).
 */
export type CardVariant = 'glass' | 'elevated' | 'frosted' | 'solid' | 'tinted'

const variantClass: Record<CardVariant, string> = {
  glass: 'border-2 border-white bg-surface-glass backdrop-blur-glass',
  elevated: 'bg-surface-card shadow-neu-card',
  frosted: 'bg-surface-card-strong shadow-neu-card',
  solid: 'border-3 border-surface-card-solid-border bg-white',
  tinted: 'bg-(image:--gradient-card-tinted) shadow-card-soft',
}

export function cardClass(variant: CardVariant, className?: string): string {
  return cn('rounded-lg', variantClass[variant], className)
}
