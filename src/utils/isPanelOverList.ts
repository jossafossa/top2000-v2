/** On a small screen a song or artist opens on top of the list, see Panel.module.scss */
export const isPanelOverList = () => !matchMedia("(min-width: 992px)").matches;
