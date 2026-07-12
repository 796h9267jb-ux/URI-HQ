import type { ReactNode } from 'react';
export function Badge({children,tone='neutral'}:{children:ReactNode,tone?:string}){return <span className={`badge ${tone}`}>{children}</span>}
export function Empty({children}:{children:ReactNode}){return <div className="empty">{children}</div>}
export function Modal({title,children,onClose}:{title:string,children:ReactNode,onClose:()=>void}){return <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={title}><div className="modal"><div className="modal-head"><h2>{title}</h2><button className="icon-button" onClick={onClose}>×</button></div>{children}</div></div>}
export function Field({label,children}:{label:string,children:ReactNode}){return <label className="field"><span>{label}</span>{children}</label>}
