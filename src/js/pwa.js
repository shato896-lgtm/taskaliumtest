// ホーム画面に追加したときのオフライン対応（GitHub Pages などの https でだけ動く）
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)){
  addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(e=>console.warn("sw",e)));
}
