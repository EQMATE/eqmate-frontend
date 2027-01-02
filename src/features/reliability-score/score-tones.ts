export const scoreTones = {
  up: 'bg-[#e2f3e6] text-[#1c6b36]',
  down: 'bg-[#ffe3e1] text-[#a8231e]',
  warning: 'bg-[#fff0d4] text-[#8a5300]',
  neutral: 'bg-[#f0f2f9] text-[#5b6478]',
  pending: 'bg-[#eef2ff] text-[#3730a3]',
}

export type ScoreTone = keyof typeof scoreTones
