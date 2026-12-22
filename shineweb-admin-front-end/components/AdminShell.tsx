'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LayoutDashboard, Inbox, Package, BriefcaseBusiness, FolderKanban, Layers3, Newspaper, Factory, Tags, Handshake, MessageSquareQuote, Users, LogOut, Menu, X, ShieldCheck } from 'lucide-react';
import { AdminUser, TOKEN_KEY, USER_KEY } from '../lib/api';
import styles from './admin.module.css';
const nav = [
  { label:'Overview', href:'/dashboard', icon:LayoutDashboard, group:'WORKSPACE' },
  { label:'Enquiries', href:'/enquiries', icon:Inbox, group:'WORKSPACE' },
  { label:'Products', href:'/products', icon:Package, group:'WEBSITE CONTENT' },
  { label:'Services', href:'/services', icon:BriefcaseBusiness, group:'WEBSITE CONTENT' },
  { label:'Projects', href:'/projects', icon:FolderKanban, group:'WEBSITE CONTENT' },
  { label:'Solutions', href:'/solutions', icon:Layers3, group:'WEBSITE CONTENT' },
  { label:'Blogs', href:'/blogs', icon:Newspaper, group:'WEBSITE CONTENT' },
  { label:'Industries', href:'/industries', icon:Factory, group:'WEBSITE CONTENT' },
  { label:'Offers', href:'/offers', icon:Tags, group:'WEBSITE CONTENT' },
  { label:'Partners', href:'/partners', icon:Handshake, group:'WEBSITE CONTENT' },
  { label:'Testimonials', href:'/testimonials', icon:MessageSquareQuote, group:'WEBSITE CONTENT' },
  { label:'Admin users', href:'/users', icon:Users, group:'SYSTEM' },
];
export default function AdminShell({ children, title, eyebrow='ADMINISTRATION' }: { children:ReactNode; title:string; eyebrow?:string }) {
  const pathname=usePathname(); const router=useRouter(); const [user,setUser]=useState<AdminUser|null>(null); const [ready,setReady]=useState(false); const [mobile,setMobile]=useState(false);
  useEffect(()=>{const token=localStorage.getItem(TOKEN_KEY);const raw=localStorage.getItem(USER_KEY);if(!token||!raw){router.replace('/login');return;}try{const parsed=JSON.parse(raw) as AdminUser;if(parsed.role!=='admin'){localStorage.removeItem(TOKEN_KEY);localStorage.removeItem(USER_KEY);router.replace('/login');return;}setUser(parsed);setReady(true);}catch{router.replace('/login');}},[router]);
  function logout(){localStorage.removeItem(TOKEN_KEY);localStorage.removeItem(USER_KEY);router.replace('/login');}
  if(!ready||!user)return <div className={styles.loading}>Loading secure workspace…</div>;
  const groups=[...new Set(nav.map(n=>n.group))];
  return <div className={styles.shell}><aside className={`${styles.sidebar} ${mobile?styles.sidebarOpen:''}`}><div className={styles.brand}><div className={styles.brandMark}>S<span>.</span></div><div><b>SHINEWEB</b><small>ADMIN CONSOLE</small></div><button className={styles.mobileClose} onClick={()=>setMobile(false)}><X size={18}/></button></div><div className={styles.sideScroll}>{groups.map(group=><div key={group}><p className={styles.navLabel}>{group}</p>{nav.filter(n=>n.group===group).map(item=>{const Icon=item.icon;return <Link key={item.href} href={item.href} onClick={()=>setMobile(false)} className={`${styles.navItem} ${pathname===item.href?styles.navActive:''}`}><Icon size={17}/><span>{item.label}</span></Link>})}</div>)}</div><div className={styles.sideBottom}><div className={styles.userLine}><div className={styles.avatar}>{user.name.slice(0,1).toUpperCase()}</div><div><b>{user.name}</b><small>Administrator</small></div></div><button className={styles.logout} onClick={logout}><LogOut size={16}/> Sign out</button></div></aside>{mobile&&<button className={styles.scrim} onClick={()=>setMobile(false)} aria-label="Close menu"/>}<main className={styles.main}><header className={styles.topbar}><button className={styles.mobileMenu} onClick={()=>setMobile(true)}><Menu/></button><div><div className={styles.eyebrow}>{eyebrow}</div><h1>{title}</h1></div><div className={styles.topRight}><span className={styles.online}><i/> API workspace</span><div className={styles.topAvatar}>{user.name.slice(0,1).toUpperCase()}</div></div></header><div className={styles.content}>{children}</div><footer className={styles.footer}><span>© {new Date().getFullYear()} Shineweb Tech Creations</span><span><ShieldCheck size={13}/> Secure administration</span></footer></main></div>;
}
