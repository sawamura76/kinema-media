import {useLayoutEffect,useState,type CSSProperties,type ReactNode} from 'react';
import './libraryHeader.css';
/** The second row of the app menu, shared by every library. */
export default function LibraryHeader({children}:{children:ReactNode}){
 const [top,setTop]=useState(()=>document.querySelector('.top-nav')?.getBoundingClientRect().height??64);
 useLayoutEffect(()=>{const nav=document.querySelector('.top-nav');if(!nav)return;const observer=new ResizeObserver(()=>setTop(nav.getBoundingClientRect().height));observer.observe(nav);return()=>observer.disconnect();},[]);
 return <div className="library-page-header music-top-toolbar" data-sticky-top="" style={{'--header-top':`${top}px`} as CSSProperties}>{children}</div>;
}
