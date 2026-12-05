(function(){
"use strict";
var grid=document.getElementById("video-grid");if(!grid)return;
var featuredVideos=[{
 id:"featured-spbh3pZR8Zs",
 title:"Featured Samma Skyline Short",
 youtube_id:"spbh3pZR8Zs",
 category:"Featured",
 description:"Watch this featured short on the Samma Skyline Developments website.",
 sort_order:0,
 published:true,
 is_featured:true,
 is_short:true
}];
var videos=[],activeCategory="All",query="",selectedId=null;
var player=document.getElementById("video-player"),meta=document.getElementById("video-player-meta");
var categories=document.getElementById("video-categories"),search=document.getElementById("video-search");
function esc(value){return String(value==null?"":value).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function showMessage(title,body){grid.innerHTML='<div class="video-empty-state"><b>'+esc(title)+'</b>'+esc(body)+'</div>'}
function withFeaturedVideos(items){
 var source=Array.isArray(items)?items:[];
 var featured=featuredVideos.map(function(seed){
  var existing=source.find(function(item){return item.youtube_id===seed.youtube_id});
  return existing?Object.assign({},existing,{is_featured:true,is_short:true}):seed;
 });
 return featured.concat(source.filter(function(item){return !featuredVideos.some(function(seed){return seed.youtube_id===item.youtube_id})}));
}
function filtered(){return videos.filter(function(v){var ok=activeCategory==="All"||v.category===activeCategory;var text=(v.title+" "+(v.description||"")+" "+(v.category||"")).toLowerCase();return ok&&(!query||text.indexOf(query)>-1)})}
function renderCategories(){var names=["All"].concat(Array.from(new Set(videos.map(function(v){return v.category||"Company updates"}))).sort());categories.innerHTML=names.map(function(name){return '<button type="button" class="video-category" data-category="'+esc(name)+'" aria-pressed="'+String(activeCategory===name)+'">'+esc(name)+'</button>'}).join("")}
function playVideo(video){
 selectedId=video.id;
 var isShort=video.is_short===true;
 player.classList.toggle("is-short",isShort);
 player.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(video.youtube_id)+'?rel=0&playsinline=1" title="'+esc(video.title)+'" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
 meta.innerHTML='<h2>'+esc(video.title)+'</h2><p>'+esc(video.description||video.category||"Samma Skyline Developments video")+'</p>';
 renderGrid();
}
function renderGrid(){var list=filtered();if(!list.length){showMessage(videos.length?"No videos match this search.":"No videos have been published yet. Please check back for official Samma Skyline updates.");return}grid.innerHTML=list.map(function(v){return '<button type="button" class="video-card'+(v.is_featured?' video-card-featured':'')+'" data-video-id="'+esc(v.id)+'" aria-pressed="'+String(v.id===selectedId)+'"><img src="https://i.ytimg.com/vi/'+encodeURIComponent(v.youtube_id)+'/hqdefault.jpg" alt="" loading="lazy"><span><b>'+esc(v.title)+'</b><small>'+esc(v.is_featured?"Featured video":(v.category||"Company updates"))+'</small></span></button>'}).join("")}
function openRequestedVideo(){var params=new URLSearchParams(window.location.search),requested=params.get("video");if(!requested)return;var selected=videos.find(function(v){return v.youtube_id===requested||v.id===requested});if(selected)playVideo(selected)}
grid.addEventListener("click",function(event){var card=event.target.closest("[data-video-id]");if(!card)return;var v=videos.find(function(x){return x.id===card.getAttribute("data-video-id")});if(v)playVideo(v)});
categories.addEventListener("click",function(event){var b=event.target.closest("[data-category]");if(!b)return;activeCategory=b.getAttribute("data-category");renderCategories();renderGrid()});
search.addEventListener("input",function(){query=search.value.trim().toLowerCase();renderGrid()});
fetch("/api/site-videos",{cache:"no-store"}).then(async function(response){var data=await response.json().catch(function(){return{}});if(!response.ok)throw new Error(data.error||"The video library is not available yet.");videos=withFeaturedVideos(data.videos);renderCategories();renderGrid();openRequestedVideo()}).catch(function(){videos=withFeaturedVideos([]);renderCategories();renderGrid();openRequestedVideo()});
})();