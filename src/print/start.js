if(typeof ResizeObserver!=='undefined'){let lastWidth=0;new ResizeObserver(()=>{const w=viewStage.clientWidth;if(w!==lastWidth){lastWidth=w;previewSizing();}}).observe(viewStage);}window.addEventListener('resize',previewSizing);

relayout();
$('#lutPreviewSource').onchange=refreshLutLibrary;$('#lutFavoritesOnly').onchange=refreshLutLibrary;$('#refreshLutThumbs').onclick=refreshLutLibrary;refreshLutLibrary();loadFavorites();
