import fs from "node:fs";
import path from "node:path";
const ROOT=process.cwd(), POSTS_DIR=path.join(ROOT,"content/posts"), OUT_DIR=path.join(ROOT,"dist"), BLOG_DIR=path.join(OUT_DIR,"blogs");
const BASE_URL="https://mangalsinghkhosa.com", AUTHOR="Mangal Singh Khosa";
const PERSON_ID=BASE_URL+"/#person", WEBSITE_ID=BASE_URL+"/#website";
const START="<!-- CMS-POSTS:START -->", END="<!-- CMS-POSTS:END -->";
const esc=(v="")=>String(v).replace(/&amp;/g,"&").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
function safeUrl(v){const u=String(v||"").trim();return /^(https?:\/\/|\/|#)/i.test(u)?u:"#";}
function inline(s){
 let h=esc(s);
 h=h.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g,(_,a,u)=>'<img src="'+esc(safeUrl(u))+'" alt="'+a+'" loading="lazy">');
 h=h.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*|#[^\s)]*)\)/g,(_,t,u)=>'<a href="'+esc(safeUrl(u))+'" rel="noopener noreferrer">'+t+"</a>");
 h=h.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/\*([^*]+)\*/g,"<em>$1</em>");
 const tick=String.fromCharCode(96);
 h=h.replace(new RegExp(tick+"([^"+tick+"]+)"+tick,"g"),"<code>$1</code>");
 return h;
}
function markdownToHtml(md){
 const out=[];let p=[],list=null,q=[];
 const closeList=()=>{if(list)out.push(list==="ul"?"</ul>":"</ol>");list=null;};
 const flushP=()=>{if(p.length)out.push("<p>"+inline(p.join(" "))+"</p>");p=[];};
 const flushQ=()=>{if(q.length)out.push("<blockquote><p>"+inline(q.join(" "))+"</p></blockquote>");q=[];};
 for(const line of String(md||"").split(/\r?\n/)){
  const t=line.trim();
  if(!t){flushP();closeList();flushQ();continue;}
  if(/^#{1,3}\s/.test(t)){flushP();closeList();flushQ();const n=t.match(/^#+/)[0].length,tag="h"+(n+1);out.push("<"+tag+">"+inline(t.replace(/^#{1,3}\s+/,""))+"</"+tag+">");}
  else if(/^>\s?/.test(t)){flushP();closeList();q.push(t.replace(/^>\s?/,""));}
  else if(/^[-*]\s+/.test(t)||/^\d+\.\s+/.test(t)){flushP();flushQ();const kind=/^\d+\./.test(t)?"ol":"ul";if(list!==kind){closeList();out.push(kind==="ul"?"<ul>":"<ol>");list=kind;}out.push("<li>"+inline(t.replace(/^(?:[-*]|\d+\.)\s+/,""))+"</li>");}
  else if(/^(---|\*\*\*)$/.test(t)){flushP();closeList();flushQ();out.push("<hr>");}
  else{closeList();flushQ();p.push(t);}
 }
 flushP();closeList();flushQ();return out.join("\n");
}
function scalar(v=""){
 const s=String(v).trim();if(s==="true")return true;if(s==="false")return false;
 if((s.startsWith('"')&&s.endsWith('"'))||(s.startsWith("'")&&s.endsWith("'")))return s.slice(1,-1).replaceAll('""','"').replaceAll("\\'","'");
 return s;
}
function parsePost(src,file){
 const m=src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
 if(!m)throw Error(file+": missing YAML front matter.");
 const d={},lines=m[1].split(/\r?\n/);let active=null;
 for(let i=0;i<lines.length;i++){
  const line=lines[i];if(!line.trim()||line.trim().startsWith("#"))continue;
  const item=line.match(/^\s+-\s+(.+)$/);
  if(item&&active){d[active].push(scalar(item[1]));continue;}
  const f=line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
  if(!f)continue;
  const key=f[1],val=f[2].trim();
  if(val===">-"||val===">"||val==="|-"||val==="|"){
   const block=[];let j=i+1;
   while(j<lines.length&&(!lines[j].trim()||/^[ \t]+/.test(lines[j]))){
    block.push(lines[j].replace(/^[ \t]{2}/,""));j++;
   }
   while(block.length&&!block[block.length-1].trim())block.pop();
   d[key]=val.startsWith(">")?block.map(x=>x.trim()).filter(Boolean).join(" "):block.join("\n").trim();
   i=j-1;active=null;continue;
  }
  if(!val&&key==="tags"){d[key]=[];active=key;}else{active=null;d[key]=scalar(val);}
 }
 for(const k of ["title","slug","date","category","description"])if(!d[k])throw Error(file+": missing "+k+".");
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.slug))throw Error(file+": invalid slug.");
 if(d.draft===true||String(d.draft).toLowerCase()==="true")return null;
 if(!m[2].trim())throw Error(file+": article body is empty.");
 return {...d,body:m[2].trim(),file};
}
function readPosts(){if(!fs.existsSync(POSTS_DIR))return[];return fs.readdirSync(POSTS_DIR).filter(f=>f.endsWith(".md")).map(f=>parsePost(fs.readFileSync(path.join(POSTS_DIR,f),"utf8"),f)).filter(Boolean);}
function imageUrl(v){if(!v)return BASE_URL+"/assets/mangal-singh-khosa-home.webp";return /^https?:\/\//i.test(v)?v:BASE_URL+(v.startsWith("/")?v:"/"+v);}
function makeArticle(p){
 const url=BASE_URL+"/blogs/"+p.slug+".html",title=esc(p.title),desc=esc(p.seo_description||p.description),cover=imageUrl(p.cover_image),category=esc(p.category.toUpperCase());
 const schema={"@context":"https://schema.org","@graph":[
  {"@type":"Person","@id":PERSON_ID,name:AUTHOR,url:BASE_URL+"/",jobTitle:"Sales & Marketing Expert for Business Growth"},
  {"@type":"WebSite","@id":WEBSITE_ID,url:BASE_URL+"/",name:AUTHOR,publisher:{"@id":PERSON_ID},inLanguage:"en-IN"},
  {"@type":"Article","@id":url+"#article",headline:p.title,description:p.seo_description||p.description,datePublished:p.date,url,image:cover,keywords:Array.isArray(p.tags)?p.tags:[],mainEntityOfPage:{"@type":"WebPage","@id":url},author:{"@id":PERSON_ID},publisher:{"@id":PERSON_ID},inLanguage:"en-IN",isPartOf:{"@id":WEBSITE_ID}},
  {"@type":"BreadcrumbList",itemListElement:[
   {"@type":"ListItem",position:1,name:"Home",item:BASE_URL+"/"},
   {"@type":"ListItem",position:2,name:"Insights",item:BASE_URL+"/blogs.html"},
   {"@type":"ListItem",position:3,name:p.title,item:url}
  ]}
 ]};
 const nav='<header class="site-header"><a class="brand" href="../index.html"><span class="brand-mark">MK</span><span>Mangal Singh Khosa<small>Sales • Marketing • Growth</small></span></a><button aria-expanded="false" aria-label="Open navigation" class="menu-toggle">☰</button><nav class="nav"><a href="../index.html">Home</a><a href="../about.html">About</a><a href="../expertise.html">Expertise</a><a href="../growth-360.html">Growth 360</a><a class="active" href="../blogs.html">Insights</a><a href="../books.html">Books</a><a class="nav-cta" href="../contact.html">Start a conversation ↗</a></nav></header>';
 const lead=p.lead?'<p class="lead">'+esc(p.lead)+'</p>':"";
 const img=p.cover_image?'<figure class="cms-cover"><img src="'+esc(p.cover_image)+'" alt="'+esc(p.title)+'" loading="eager" style="width:100%;height:auto;border-radius:8px"></figure>':"";
 return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="index,follow"><meta name="generator" content="Khosa Blog CMS"><title>'+esc(p.seo_title||p.title+" | "+AUTHOR)+'</title><meta name="description" content="'+desc+'"><link rel="canonical" href="'+url+'"><meta property="og:type" content="article"><meta property="og:title" content="'+title+'"><meta property="og:description" content="'+desc+'"><meta property="og:site_name" content="'+AUTHOR+'"><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+esc(cover)+'"><meta property="og:locale" content="en_IN"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+title+'"><meta name="twitter:description" content="'+desc+'"><meta name="twitter:image" content="'+esc(cover)+'"><meta name="author" content="'+AUTHOR+'"><meta name="theme-color" content="#102B4E"><link rel="stylesheet" href="../assets/styles.css"><script type="application/ld+json">'+JSON.stringify(schema)+'</script></head><body><a class="skip-link" href="#main-content">Skip to main content</a>'+nav+'<main id="main-content"><section class="wrap article-wrap"><article class="article"><p class="eyebrow">'+category+'</p><h1>'+title+'</h1><p class="article-meta">'+AUTHOR.toUpperCase()+' · IDEAS &amp; INSIGHTS · '+esc(p.date)+'</p>'+img+lead+markdownToHtml(p.body.replace(/^\s*#\s+(.+?)\s*(?:\r?\n)+/, (match,heading)=>heading.trim().toLowerCase()===String(p.title).trim().toLowerCase()?"":match))+'<p class="notice">These are general professional perspectives, not a substitute for a business-specific assessment. Recommendations should be adapted to the facts and context of each organization.</p><p><a class="text-link" href="../blogs.html">← BACK TO IDEAS &amp; INSIGHTS</a></p></article></section></main><footer class="footer"><span>© <span data-year=""></span> Mangal Singh Khosa. All rights reserved.</span><div class="footer-links"><a href="https://www.linkedin.com/in/khosa-mangal-singh/" rel="noopener" target="_blank">LinkedIn ↗</a><a href="../contact.html">Contact</a></div></footer><script src="../assets/site.js"></script></body></html>';
}
function updateListing(posts){
 const file=path.join(OUT_DIR,"blogs.html");let html=fs.readFileSync(file,"utf8");
 if(!html.includes(START)||!html.includes(END))throw Error("blogs.html CMS markers missing; will not alter legacy listing.");
 const markerStart=html.indexOf(START),markerEnd=html.indexOf(END)+END.length;
 const after=html.slice(markerEnd);
 const legacyMatch=after.match(/^\s*(<section class="wrap blog-list">[\s\S]*?<\/section>)/);
 if(!legacyMatch)throw Error("Existing Insights list not found; refusing to replace the listing.");
 const legacyInner=legacyMatch[1].replace(/^<section[^>]*>/,"").replace(/<\/section>$/,"");
 let number=0;
 const cmsCards=[...posts].sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(p=>{
  number++;
  return '<article class="blog-card"><span class="meta">'+String(number).padStart(2,"0")+" / "+esc(p.category.toUpperCase())+'</span><div><h2><a href="blogs/'+esc(p.slug)+'.html">'+esc(p.title)+'</a></h2><p>'+esc(p.description)+'</p></div><a href="blogs/'+esc(p.slug)+'.html">READ ↗</a></article>';
 });
 const legacyCards=legacyInner.replace(/<span class="meta">\s*\d+\s*\/\s*/g,()=>'<span class="meta">'+String(++number).padStart(2,"0")+" / ");
 const combined='<section class="wrap blog-list">'+cmsCards.join("")+legacyCards+'</section>';
 const replacement=START+"\n"+combined+"\n"+END;
 const replaceEnd=markerEnd+legacyMatch[0].length;
 html=html.slice(0,markerStart)+replacement+html.slice(replaceEnd);
 fs.writeFileSync(file,html);
}
function updateSitemap(posts){
 const file=path.join(OUT_DIR,"sitemap.xml");let xml=fs.readFileSync(file,"utf8");
 for(const p of posts){
  const loc=BASE_URL+"/blogs/"+p.slug+".html",tag="<loc>"+loc+"</loc>",idx=xml.indexOf(tag);
  const entry="  <url>\n    "+tag+"\n    <lastmod>"+esc(p.date).slice(0,10)+"</lastmod>\n  </url>";
  if(idx>=0){const s=xml.lastIndexOf("<url>",idx),e=xml.indexOf("</url>",idx)+"</url>".length;if(s>=0)xml=xml.slice(0,s)+entry+xml.slice(e);}
  else xml=xml.replace("</urlset>",entry+"\n</urlset>");
 }
 fs.writeFileSync(file,xml);
}
function main(){
 if(fs.existsSync(OUT_DIR))fs.rmSync(OUT_DIR,{recursive:true,force:true});
 fs.mkdirSync(OUT_DIR,{recursive:true});
 const excluded=new Set([".git",".github",".pages.yml","content","scripts","node_modules","dist","package.json","package-lock.json",".node-version","BLOG-CMS-SETUP.md"]);
 for(const item of fs.readdirSync(ROOT,{withFileTypes:true})){
  if(excluded.has(item.name))continue;
  const src=path.join(ROOT,item.name),dest=path.join(OUT_DIR,item.name);
  if(item.isDirectory())fs.cpSync(src,dest,{recursive:true});else fs.copyFileSync(src,dest);
 }
 fs.mkdirSync(BLOG_DIR,{recursive:true});
 const posts=readPosts(),seen=new Set();
 for(const p of posts){
  if(seen.has(p.slug))throw Error("Duplicate blog slug: "+p.slug);seen.add(p.slug);
  const out=path.join(BLOG_DIR,p.slug+".html");
  if(fs.existsSync(out)&&!fs.readFileSync(out,"utf8").includes('name="generator" content="Khosa Blog CMS"'))throw Error("Slug collision with existing legacy article: "+p.slug+". Choose another slug. Existing articles are protected.");
  fs.writeFileSync(out,makeArticle(p));
 }
 updateListing(posts);updateSitemap(posts);
 console.log("Blog build complete. Published CMS posts: "+posts.length+". Legacy articles preserved.");
}
main();
