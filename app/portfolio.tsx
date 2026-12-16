"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CATEGORIES, type Catalog, type Category, type Media } from "../lib/types";
type Film = { src: string; poster?: string; title: string };

function FilmPreview({ film, onOpen, width, height }: {
 film: Film;
 onOpen: (film: Film) => void;
 width?: number;
 height?: number;
}) {
 return (
  <button
   type="button"
   className="film film-preview"
   aria-label={`Watch ${film.title}`}
   aria-haspopup="dialog"
   style={width && height ? { aspectRatio: `${width} / ${height}` } : undefined}
   onClick={() => onOpen(film)}
  >
   {film.poster && <img src={film.poster} alt="" loading="lazy" decoding="async" />}
   <span className="film-preview-play" aria-hidden="true" />
  </button>
 );
}

type MenuFrame={sources:string[];portrait:boolean};
function MenuFrameView({frame,classes,onLoad}:{frame:MenuFrame;classes:string;onLoad?:()=>void}){
 return <div className={`menu-frame ${frame.portrait?"menu-frame-portraits":"menu-frame-landscape"} ${classes}`}>
  {frame.sources.map((source,i)=><img key={`${source}-${i}`} src={source} alt="" onLoad={i===0?onLoad:undefined}/>)}</div>;
}
const REDUCED_MOTION="(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange:()=>void){
 const query=window.matchMedia(REDUCED_MOTION);
 query.addEventListener("change",onChange);
 return()=>query.removeEventListener("change",onChange);
}
export default function Portfolio({catalog,view="home",preview=false}:{catalog:Catalog;view?:Category|"home"|"about"|"contact";preview?:boolean}){
 const [menu,setMenu]=useState(false);const [lightbox,setLightbox]=useState<number|null>(null);const reducedMotion=useSyncExternalStore(subscribeReducedMotion,()=>window.matchMedia(REDUCED_MOTION).matches,()=>false);const [pausedChoice,setPaused]=useState<boolean|null>(null);const paused=pausedChoice??reducedMotion;const [hover,setHover]=useState<Category|null>(null);const [slideIndex,setSlideIndex]=useState(0);const [incoming,setIncoming]=useState(false);
 const [activeFilm, setActiveFilm] = useState<Film | null>(null);
 const filmDialog = useRef<HTMLDialogElement>(null);
 const video=useRef<HTMLVideoElement>(null);const menuDialog=useRef<HTMLDialogElement>(null);const imageDialog=useRef<HTMLDialogElement>(null);

 const [outgoingSlide,setOutgoingSlide]=useState<MenuFrame|null>(null);const [hoverReady,setHoverReady]=useState(false);
 const visibleSlide=useRef<MenuFrame|null>(null);const hoverTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const projects=catalog.projects.filter(p=>p.visible&&p.category===view);const media=projects.flatMap(p=>p.media);
 const weddingPhotos=projects.flatMap(p=>p.media.filter(m=>m.kind==="image").map(m=>({project:p,media:m})));
 const weddingFilms=projects.flatMap(p=>p.media.filter(m=>m.kind==="video").map(m=>({project:p,media:m})));
 // Preserve the requested wedding film order.
 const weddingFilmRows=[["A51"],["A48","W01"],["W02","W03","W04"],["W05"],["A49","W06"],["A50"]];
 const filmRows = weddingFilmRows.map((ids, index) => ({
  key: ids.join("-"),
  className: index === 1 ? "wedding-film-row-portraits" : index === 2 ? "wedding-film-row-feature" : "",
  films: ids.flatMap(id => weddingFilms.filter(({ media }) => media.id === id)),
  added: false,
 }));
 const curatedFilmIds = new Set(weddingFilmRows.flat());
 const addedFilms = weddingFilms.filter(({ media }) => !curatedFilmIds.has(media.id));
 for (let index = 0; index < addedFilms.length; index += 2) {
  const films = addedFilms.slice(index, index + 2);
  filmRows.push({
   key: films.map(({ media }) => media.id).join("-"),
   className: "wedding-film-row-added",
   films,
   added: true,
  });
 }
 const label=(c:Category)=>catalog.settings.categoryLabels?.[c]||c;
 useEffect(()=>{if(reducedMotion&&pausedChoice===null)video.current?.pause();},[reducedMotion,pausedChoice]);
 useEffect(()=>{
  const pauseOtherVideos=(event:Event)=>{
   const playing=event.target;
   if(!(playing instanceof HTMLVideoElement))return;
   document.querySelectorAll("video").forEach(other=>{
    if(other!==playing&&!other.paused)other.pause();
   });
   if(video.current&&video.current!==playing)setPaused(true);
   if(video.current===playing)setPaused(false);
  };
  // Media play events do not bubble; capture also covers the lightbox and editor preview.
  document.addEventListener("play",pauseOtherVideos,true);
  return()=>document.removeEventListener("play",pauseOtherVideos,true);
 },[]);
 useEffect(()=>{if(menu)menuDialog.current?.showModal();else menuDialog.current?.close();},[menu]);
 useEffect(()=>{if(lightbox!==null)imageDialog.current?.showModal();else imageDialog.current?.close();},[lightbox]);
 useEffect(() => {
  const dialog = filmDialog.current;
  if (!dialog) return;
  if (activeFilm && !dialog.open) dialog.showModal();
  if (!activeFilm && dialog.open) dialog.close();
 }, [activeFilm]);
 const hasOpenDialog = menu || lightbox !== null || activeFilm !== null;
 useEffect(() => {
  if (!hasOpenDialog) return;
  const previousOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  return () => { document.body.style.overflow = previousOverflow; };
 }, [hasOpenDialog]);
 const menuMedia=hover?catalog.projects.filter(p=>p.visible&&p.category===hover).flatMap(p=>p.media).filter(m=>m.kind==="image"||!!m.poster):[];
 const currentSlide=menuMedia[slideIndex%menuMedia.length];const nextSlide=menuMedia[(slideIndex+1)%menuMedia.length];
 const slideSource=(m:Media)=>m.kind==="image"?m.src:m.poster;
 const frameFor=(m:Media|undefined,index:number):MenuFrame|null=>{
  if(!m)return null;
  const source=slideSource(m);if(!source)return null;
  if(m.width>=m.height)return {sources:[source],portrait:false};
  const portraits=menuMedia.filter(item=>item.width<item.height&&slideSource(item));
  if(portraits.length<2)return {sources:[source],portrait:false};
  const position=portraits.findIndex(item=>item.id===m.id);
  const offset=position<0?index:position;
  return {sources:[slideSource(portraits[(offset+portraits.length-1)%portraits.length])!,source,slideSource(portraits[(offset+1)%portraits.length])!],portrait:true};
 };
 const currentFrame=frameFor(currentSlide,slideIndex);
 const nextFrame=frameFor(nextSlide,slideIndex+1);
 // Each new collection starts its menu slideshow from the first frame.
 const selectHover=(category:Category|null)=>{setHover(category);setSlideIndex(0);setIncoming(false);};
 const changeHover=(category:Category)=>{
  if(category===hover)return;
  if(hoverTimer.current)clearTimeout(hoverTimer.current);
  setOutgoingSlide(visibleSlide.current);
  setHoverReady(false);
  selectHover(category);
  if(!catalog.projects.some(p=>p.visible&&p.category===category&&p.media.some(m=>m.kind==="image"||!!m.poster)))hoverTimer.current=setTimeout(()=>setOutgoingSlide(null),900);
 };
 useEffect(()=>()=>{if(hoverTimer.current)clearTimeout(hoverTimer.current);},[]);
 const revealHover=()=>{
  // Wait for the new photograph to decode before fading over the last one.
  requestAnimationFrame(()=>requestAnimationFrame(()=>setHoverReady(true)));
  hoverTimer.current=setTimeout(()=>setOutgoingSlide(null),900);
 };
 useEffect(()=>{if(currentFrame&&hoverReady)visibleSlide.current=currentFrame;},[currentSlide,hoverReady]);
 useEffect(()=>{if(!menu||!hover||menuMedia.length<2||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const fade=window.setTimeout(()=>setIncoming(true),3200);
  const advance=window.setTimeout(()=>{setSlideIndex(i=>(i+1)%menuMedia.length);setIncoming(false);},4000);
  return()=>{window.clearTimeout(fade);window.clearTimeout(advance);};
 },[menu,hover,slideIndex,menuMedia.length]);
 const href=(v:string)=>preview?`#${v}`:`/${v}`;
 const navigate=(v:string)=>{if(preview){window.dispatchEvent(new CustomEvent("preview-view",{detail:v}));setMenu(false);}else window.location.href=v==="home"?"/":href(v);};
 const changeLightbox=(direction:number)=>setLightbox(n=>n===null?null:(n+direction+media.length)%media.length);
 const tel=(p:string)=>`tel:+92${p.replace(/\D/g,"").replace(/^0/,"")}`;
 return <div className={`portfolio ${view==="home"?"entrance":"interior"}`}>
  <header className="site-header"><span className="header-left">{view!=="home"&&view!=="about"&&view!=="contact"?label(view):view==="home"?"":"RedCam Studio"}</span><a className="logo" href={preview?"#home":"/"} onClick={e=>{if(preview){e.preventDefault();navigate("home");}}} aria-label="RedCam Studio home"><img src="/media/logo.png" alt="RedCam Studio" width="1807" height="517"/></a><button className="menu-button" onClick={()=>{selectHover(null);setMenu(true);}}>MENU</button></header>
  {view==="home"?<main className="entrance-scene">
   <video ref={video} className="entrance-video" autoPlay={!paused} muted loop playsInline preload="auto" poster={catalog.settings.heroPoster} key={catalog.settings.heroVideo}><source src={catalog.settings.heroVideo} type="video/mp4"/></video><div className="entrance-shade"/>
   <button className="enter-button" onClick={()=>{selectHover(null);setMenu(true);}}>ENTER</button>
   <span className="entrance-location">KARACHI · HYDERABAD</span><button className="motion-control" onClick={()=>{if(paused)video.current?.play();else video.current?.pause();setPaused(!paused);}} aria-label={paused?"Play entrance film":"Pause entrance film"}>{paused?"PLAY FILM":"PAUSE FILM"}</button>
  </main>:view==="about"?<main className="text-page about-page"><p className="eyebrow">THE STUDIO</p><h1>IMAGES.<br/>MOVING STORIES.</h1><p className="studio-description">{catalog.settings.about}</p><div className="about-media"><FilmPreview film={{src:"/media/A47.mp4",poster:"/media/A47-poster.webp",title:"Inside RedCam Studio"}} onOpen={setActiveFilm}/><p>INSIDE REDCAM STUDIO</p></div><div className="partner-image"><p className="eyebrow">PARTNERS & COLLABORATIONS</p><img src="/media/A40.webp" alt="RedCam Studio supplied partners and collaborations poster" loading="lazy"/></div><button className="text-link" onClick={()=>navigate("contact")}>LET’S TALK ABOUT YOUR PROJECT</button></main>:view==="contact"?<main className="text-page contact-page"><p className="eyebrow">START A CONVERSATION</p><h1>LET’S MAKE<br/>SOMETHING GREAT.</h1><p className="contact-intro">Call us to discuss your shoot, film or campaign.</p><div className="phone-links">{catalog.settings.phones.map(p=><a href={tel(p)} key={p}>{p}</a>)}</div><p className="phone-note">Both numbers serve both branches.</p><div className="branch-grid">{[["KARACHI",catalog.settings.karachi],["HYDERABAD",catalog.settings.hyderabad]].map(([city,address])=><div key={city}><h2>{city}</h2><address>{address}</address><a className="text-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer">VIEW LOCATION</a></div>)}</div><div className="social-links"><a href="https://www.instagram.com/redcam.studio/" target="_blank" rel="noreferrer">INSTAGRAM</a><a href="https://www.facebook.com/redcam.studio22" target="_blank" rel="noreferrer">FACEBOOK</a><a href={`https://wa.me/92${catalog.settings.phones[0].replace(/\D/g,"").replace(/^0/,"")}`} target="_blank" rel="noreferrer">WHATSAPP</a></div><p className="reach">BASED IN KARACHI & HYDERABAD. WORKING ACROSS PAKISTAN.</p></main>:<main className="collection-page"><div className="collection-heading"><h1>{label(view)}</h1><span>{projects.reduce((n,p)=>n+p.media.filter(m=>m.kind==="image").length,0)} PHOTOGRAPHS / {projects.reduce((n,p)=>n+p.media.filter(m=>m.kind==="video").length,0)} FILMS</span></div>
   {view==="weddings"&&projects.length>0?<div className="wedding-gallery">
    <div className="wedding-photo-grid">{weddingPhotos.map(({project,media:m})=><figure key={m.id} className="wedding-tile"><button className="photo" aria-label={`View ${m.alt}`} onClick={()=>setLightbox(media.indexOf(m))}><img src={m.src} alt={m.alt} loading="lazy" decoding="async"/></button><figcaption>{project.title}</figcaption></figure>)}</div>
    {weddingFilms.length>0&&<section className="wedding-film-section"><h2>WEDDING FILMS</h2>
     {filmRows.filter(row => row.films.length > 0).map(row => (
      <div key={row.key} className={`wedding-film-row ${row.className}`}>
       {row.films.map(({ project, media: film }) => (
        <figure
         key={film.id}
         className="wedding-film"
         style={row.added && film.width && film.height
          ? { width: `min(100%, calc(85svh * ${film.width} / ${film.height}))` }
          : undefined}
        >
         <FilmPreview
          film={{ src: film.src, poster: film.poster, title: project.title }}
          width={row.added ? film.width : undefined}
          height={row.added ? film.height : undefined}
          onOpen={setActiveFilm}
         />
         <figcaption>{project.title}</figcaption>
        </figure>
       ))}
      </div>
     ))}
    </section>}

   </div>:projects.length===0?<div className="collection-empty"><p>Every story deserves to be seen.</p><p>For documentary commissions, speak with the studio.</p><button onClick={()=>navigate("contact")} className="text-link">DISCUSS A DOCUMENTARY</button></div>:projects.map(p=><section className={`project ${p.media.every(m=>m.kind==="video")?"film-project":""}`} key={p.id}>
    <div className="project-grid">{p.media.map(m=>m.kind==="image"?<button key={m.id} className="photo" aria-label={`View ${m.alt}`} onClick={()=>setLightbox(media.indexOf(m))}><img src={m.src} alt={m.alt} width={m.width||undefined} height={m.height||undefined} loading="lazy" decoding="async"/></button>:<FilmPreview key={m.id} film={{src:m.src,poster:m.poster,title:m.alt||p.title}} width={m.width} height={m.height} onOpen={setActiveFilm}/>)}</div><div className="project-caption"><h2>{p.title}</h2>{p.description&&<p>{p.description}</p>}</div>
   </section>)}
   <div className="next-collection"><p className="eyebrow">CONTINUE EXPLORING</p>{CATEGORIES.filter(c=>c!==view).map(c=><button key={c} onClick={()=>navigate(c)}>{label(c)}</button>)}</div>
  </main>}
  {view!=="home"&&<footer><span>© {new Date().getFullYear()} REDCAM STUDIO</span><button onClick={()=>navigate("contact")}>CONTACT</button><a href="/studio-edit">STUDIO LOGIN</a></footer>}
  <dialog ref={menuDialog} className="navigation-dialog" onCancel={()=>setMenu(false)}><div className="menu-backdrop">{outgoingSlide&&<MenuFrameView frame={outgoingSlide} classes={hoverReady||!currentFrame?"menu-frame-outgoing":""}/>}{currentFrame&&<div key={hover} className="menu-frame-layer"><MenuFrameView frame={currentFrame} classes={`menu-frame-hover ${hoverReady?"is-visible":""} ${incoming?"is-fading-out":""}`} onLoad={revealHover}/></div>}{menuMedia.length>1&&nextFrame&&<MenuFrameView frame={nextFrame} classes={`menu-frame-next ${incoming?"is-visible":""}`}/>}</div><div className="menu-top"><a href={preview?"#home":"/"} onClick={e=>{e.preventDefault();navigate("home");}}><img src="/media/logo.png" alt="RedCam Studio"/></a><button onClick={()=>setMenu(false)}>CLOSE</button></div><nav className="main-navigation" aria-label="Portfolio collections">{CATEGORIES.map(c=><button key={c} onMouseEnter={()=>changeHover(c)} onFocus={()=>changeHover(c)} onClick={()=>navigate(c)}>{label(c)}</button>)}<div className="navigation-secondary"><button onClick={()=>navigate("about")}>ABOUT</button><button onClick={()=>navigate("contact")}>CONTACT</button></div></nav><span className="menu-location">KARACHI · HYDERABAD · PAKISTAN</span></dialog>
  <dialog
   ref={filmDialog}
   className="film-dialog"
   aria-labelledby="film-dialog-title"
   onClose={() => setActiveFilm(null)}
  >
   {activeFilm && (
    <div className="film-viewer">
     <div className="film-viewer-header">
      <h2 id="film-dialog-title">{activeFilm.title}</h2>
      <button type="button" onClick={() => filmDialog.current?.close()}>Close</button>
     </div>
     <video
      key={activeFilm.src}
      src={activeFilm.src}
      poster={activeFilm.poster}
      aria-label={activeFilm.title}
      controls
      playsInline
      autoPlay
     />
    </div>
   )}
  </dialog>
  <dialog ref={imageDialog} className="lightbox-dialog" onCancel={()=>setLightbox(null)} onKeyDown={e=>{if(e.key==="ArrowRight")changeLightbox(1);if(e.key==="ArrowLeft")changeLightbox(-1);}}><button className="lightbox-close" onClick={()=>setLightbox(null)}>CLOSE</button>{lightbox!==null&&media[lightbox]&&<><div className="lightbox-media">{media[lightbox].kind==="image"?<img src={media[lightbox].src} alt={media[lightbox].alt}/>:<video src={media[lightbox].src} controls playsInline/>}</div><div className="lightbox-bottom"><button onClick={()=>changeLightbox(-1)}>PREVIOUS</button><span>{lightbox+1} / {media.length}</span><button onClick={()=>changeLightbox(1)}>NEXT</button></div></>}</dialog>
 </div>;
}
