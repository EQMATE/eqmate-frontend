/** Shared class names of the top-bar menus. */
export const popoverClass =
  'absolute top-12 right-0 z-30 rounded-[12px] border border-sa-control bg-white p-1.5 shadow-sa-popover'
export const menuItemClass =
  'flex min-h-10 w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left text-[14px] font-medium hover:bg-sa-hover'
export const textLinkClass =
  'inline-flex items-center gap-1 py-1 text-[14px] font-semibold whitespace-nowrap text-sa-link hover:underline'
export const cardClass = 'min-w-0 rounded-[14px] border border-sa-line bg-white'
// Tailwind does not let a later class win, so size and colours stay in separate pieces.
const buttonShape =
  'inline-flex items-center justify-center gap-2 rounded-[10px] border font-semibold whitespace-nowrap'
const plainTone = 'border-sa-control bg-white hover:bg-sa-hover'
export const outlineButtonClass = `${buttonShape} ${plainTone} h-11 px-[18px] text-[15px]`
export const dangerOutlineButtonClass = `${buttonShape} h-11 border-sa-danger-line bg-white px-[18px] text-[15px] text-sa-red hover:bg-sa-red-bg`
export const pageButtonClass = `${buttonShape} ${plainTone} h-9 px-[18px] text-[14px] disabled:pointer-events-none disabled:opacity-45`
/** Buttons at the bottom of the panel on the right. */
export const drawerButtonClass = {
  plain: `${buttonShape} ${plainTone} h-11 flex-1 px-3.5 text-[14px]`,
  primary: `${buttonShape} h-11 flex-1 border-sa-primary bg-sa-primary px-3.5 text-[14px] text-white hover:brightness-92`,
  danger: `${buttonShape} h-11 flex-1 border-sa-danger-line bg-white px-3.5 text-[14px] text-sa-red hover:bg-sa-red-bg`,
}
export const primaryButtonClass =
  'inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-sa-primary px-5 text-[15px] font-semibold whitespace-nowrap text-white hover:brightness-92 disabled:bg-sa-disabled disabled:text-sa-muted disabled:hover:brightness-100'
export const dangerButtonClass =
  'inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-sa-danger px-5 text-[15px] font-semibold whitespace-nowrap text-white hover:brightness-92 disabled:bg-sa-disabled disabled:text-sa-muted disabled:hover:brightness-100'
export const textAreaClass =
  'w-full resize-y rounded-[10px] border border-sa-field bg-white px-3 py-2.5 text-[15px] leading-[22px]'
export const smallHeadingClass = 'mb-2.5 text-[13px] leading-5 font-semibold text-sa-muted'

export function chipClass(selected: boolean) {
  return `inline-flex h-9 items-center rounded-[8px] border text-[14px] font-semibold whitespace-nowrap hover:border-sa-primary ${
    selected ? 'border-sa-primary bg-sa-primary text-white' : 'border-sa-control bg-white'
  }`
}
