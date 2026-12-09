(function(){
  var isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  if (!isTouch) return;
  var PR = window.__PR;
  if (!PR) { console.warn('Pop Rush: __PR hook missing'); return; }

  var css = document.createElement('style');
  css.textContent = [
    '.tbtn{position:fixed;z-index:50;display:flex;align-items:center;justify-content:center;',
    'border-radius:50%;background:rgba(27,31,59,.42);color:#fff;font:800 15px system-ui;',
    'border:2px solid rgba(255,255,255,.55);user-select:none;touch-action:none}',
    '.tbtn:active{background:rgba(255,77,109,.75)}',
    '#tFire{right:24px;bottom:118px;width:86px;height:86px}',
    '#tJump{right:124px;bottom:58px;width:64px;height:64px;font-size:12px}',
    '#tSlide{right:24px;bottom:36px;width:64px;height:64px;font-size:12px}',
    '#tStick{position:fixed;left:0;bottom:0;width:50vw;height:50vh;z-index:40;touch-action:none}',
    '#tLook{position:fixed;right:0;top:0;width:50vw;height:70vh;z-index:40;touch-action:none}',
    '#tKnob{position:absolute;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;',
    'background:rgba(27,31,59,.32);border:2px solid rgba(255,255,255,.6);display:none}'
  ].join('\n');
  document.head.appendChild(css);

  function mk(id, txt, cls) {
    var d = document.createElement('div');
    d.id = id; d.className = cls || 'tbtn';
    if (txt) d.textContent = txt;
    document.body.appendChild(d); return d;
  }
  var fire  = mk('tFire','FIRE'), jump = mk('tJump','JUMP'), slide = mk('tSlide','SLIDE');
  var stick = mk('tStick'), look = mk('tLook');
  var knob  = document.createElement('div'); knob.id = 'tKnob'; stick.appendChild(knob);

  var ui = [fire, jump, slide, stick, look];
  function sync(){ var p = PR.isPlaying(); ui.forEach(function(el){ el.style.display = p ? '' : 'none'; }); }
  setInterval(sync, 250); sync();

  fire.addEventListener('touchstart', function(e){ e.preventDefault(); PR.firing = true; },  { passive: false });
  fire.addEventListener('touchend',   function(e){ e.preventDefault(); PR.firing = false; }, { passive: false });
  fire.addEventListener('touchcancel', function(){ PR.firing = false; });

  jump.addEventListener('touchstart', function(e){ e.preventDefault(); PR.jump(); }, { passive: false });

  function shiftKey(down){
    document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup',
      { code: 'ShiftLeft', key: 'Shift', bubbles: true }));
  }
  slide.addEventListener('touchstart',  function(e){ e.preventDefault(); shiftKey(true);  }, { passive: false });
  slide.addEventListener('touchend',    function(e){ e.preventDefault(); shiftKey(false); }, { passive: false });
  slide.addEventListener('touchcancel', function(){ shiftKey(false); });

  function moveKey(code, down){
    document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup',
      { code: code, key: code, bubbles: true }));
  }

  var sx = 0, sy = 0, sid = null, TH;
  stick.addEventListener('touchstart', function(e){
    var t = e.changedTouches[0]; sid = t.identifier; sx = t.clientX; sy = t.clientY;
    var r = stick.getBoundingClientRect();
    knob.style.display = 'block';
    knob.style.left = (sx - r.left) + 'px';
    knob.style.top  = (sy - r.top)  + 'px';
    e.preventDefault();
  }, { passive: false });
  stick.addEventListener('touchmove', function(e){
    for (var i = 0; i < e.changedTouches.length; i++){
      var t = e.changedTouches[i]; if (t.identifier !== sid) continue;
      var dx = t.clientX - sx, dy = t.clientY - sy, d = Math.hypot(dx, dy), max = 54;
      if (d > max){ dx *= max / d; dy *= max / d; }
      knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      TH = max * 0.32;
      moveKey('KeyW', dy < -TH); moveKey('KeyS', dy > TH);
      moveKey('KeyA', dx < -TH); moveKey('KeyD', dx > TH);
    }
    e.preventDefault();
  }, { passive: false });
  function endStick(e){
    for (var i = 0; i < e.changedTouches.length; i++){
      if (e.changedTouches[i].identifier !== sid) continue;
      sid = null; knob.style.display = 'none'; knob.style.transform = '';
      ['KeyW','KeyA','KeyS','KeyD'].forEach(function(c){ moveKey(c, false); });
    }
  }
  stick.addEventListener('touchend', endStick);
  stick.addEventListener('touchcancel', endStick);

  var lx = 0, ly = 0, lid = null;
  look.addEventListener('touchstart', function(e){
    var t = e.changedTouches[0]; lid = t.identifier; lx = t.clientX; ly = t.clientY;
    e.preventDefault();
  }, { passive: false });
  look.addEventListener('touchmove', function(e){
    for (var i = 0; i < e.changedTouches.length; i++){
      var t = e.changedTouches[i]; if (t.identifier !== lid) continue;
      PR.addYaw(-(t.clientX - lx) * 0.0045);
      PR.addPitch(-(t.clientY - ly) * 0.0045);
      lx = t.clientX; ly = t.clientY;
    }
    e.preventDefault();
  }, { passive: false });
  look.addEventListener('touchend', function(e){
    for (var i = 0; i < e.changedTouches.length; i++){
      if (e.changedTouches[i].identifier === lid) lid = null;
    }
  });

  document.addEventListener('gesturestart', function(e){ e.preventDefault(); });
})();
