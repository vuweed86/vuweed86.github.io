/* Bộ đếm VUWEED: ghi lượt xem và lượt bấm vào Google Sheet của chủ web (Apps Script).
   Ẩn danh: mỗi trình duyệt có một mã ngẫu nhiên, không lấy tên, email hay IP.
   Chủ web mở bất kỳ trang nào với ?khongdem=1 để máy mình không bị đếm (?khongdem=0 để bật lại). */
(function(){
  var URL_GHI = 'https://script.google.com/macros/s/AKfycbyYrocLHdIrAGrooy0twalxjzCUYpybMLfKXJ5F7DmQpVWHYnkscep62eNoEog-1R-k/exec'; // link /exec của Apps Script
  var w = window, d = document, nav = navigator;
  function ls(k, v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){ return null; } }
  function ss(k, v){ try{ if(v===undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); }catch(e){ return null; } }
  function rid(){ return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
  var q = new URLSearchParams(location.search);
  if (q.get('khongdem') === '1') ls('vw-khongdem', '1');
  if (q.get('khongdem') === '0') ls('vw-khongdem', '0');
  w.VW_DEM_URL = URL_GHI;
  var tat = ls('vw-khongdem') === '1' || !URL_GHI || w.VW_KHONG_DEM;

  var moi = !ls('vw-khach');
  var khach = ls('vw-khach') || rid(); ls('vw-khach', khach);
  var phien = ss('vw-phien') || rid(); ss('vw-phien', phien);

  var ua = nav.userAgent || '';
  function nguon(){
    var u = (q.get('utm_source') || q.get('src') || '').toLowerCase();
    if (u) return u.slice(0, 30);
    if (/musical_ly|bytedance|tiktok/i.test(ua)) return 'tiktok';
    if (/Zalo/i.test(ua)) return 'zalo';
    if (/FBAN|FBAV|FB_IAB|Messenger/i.test(ua)) return 'facebook';
    if (/Instagram/i.test(ua)) return 'instagram';
    var r = d.referrer; if (!r) return 'truc-tiep';
    var h; try{ h = new URL(r).hostname.replace(/^www\./, ''); }catch(e){ return 'khac'; }
    if (h === location.hostname) return 'noi-bo';
    var m = [['tiktok','tiktok'],['google','google'],['facebook','facebook'],['fb.','facebook'],['zalo','zalo'],['youtube','youtube'],['bing','bing'],['instagram','instagram'],['linkedin','linkedin'],['coccoc','coccoc']];
    for (var i = 0; i < m.length; i++) if (h.indexOf(m[i][0]) >= 0) return m[i][1];
    return h.slice(0, 30);
  }
  var src = ss('vw-nguon'); if (!src || src === 'noi-bo') { src = nguon(); if (src !== 'noi-bo') ss('vw-nguon', src); }
  var tb = /iPad|Tablet/i.test(ua) ? 'tablet' : (/Mobi|Android|iPhone/i.test(ua) ? 'dien-thoai' : 'may-tinh');
  var br = /musical_ly|bytedance|tiktok/i.test(ua) ? 'TikTok' : /Zalo/i.test(ua) ? 'Zalo' : /FBAN|FBAV|FB_IAB/i.test(ua) ? 'Facebook' :
    /Edg\//.test(ua) ? 'Edge' : /coc_coc|CocCoc/i.test(ua) ? 'Cốc Cốc' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung' :
    /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Khác';
  var os = /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Khác';
  var trang = (location.pathname.replace(/^\/|\.html$/g, '') || 'trang-chu') + (location.hash && location.pathname === '/' ? location.hash : '');

  function gui(loai, k){
    if (tat) return;
    var p = { t: loai, k: k, p: trang, v: khach, s: phien, r: src, dv: tb, b: br, os: os,
      sc: (screen.width || 0) + 'x' + (screen.height || 0), l: (nav.language || '').slice(0, 10), n: moi ? '1' : '0' };
    var s = []; for (var key in p) s.push(key + '=' + encodeURIComponent(p[key]));
    try{ fetch(URL_GHI + '?' + s.join('&'), { mode: 'no-cors', keepalive: true }); }catch(e){}
    moi = false;
  }
  w.vwDem = function(k){ gui('click', k); };
  gui('view', 'xem-trang');
  d.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('[data-dem]');
    if (a) gui('click', a.getAttribute('data-dem'));
  }, true);
})();
