export type SaveState='idle'|'saving'|'saved'|'error';
export function announceSave(state:SaveState){window.dispatchEvent(new CustomEvent('uri-hq-save-state',{detail:state}));}
