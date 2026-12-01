// ==UserScript==
// @name         Checklist Pro v3
// @namespace    http://localhost
// @version      3.0.0
// @description  极简悬浮清单 + 语音输入
// @match        *://*/*
// @grant        GM_setValue
// @grant        GM_getValue
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  // ========== 1. 样式 ==========
  var CSS = `
    #__clp_fab{position:fixed;right:18px;bottom:18px;width:44px;height:44px;border-radius:50%;
      background:#1a1a1a;color:#fff;font-size:18px;display:flex;align-items:center;justify-content:center;
      cursor:pointer;z-index:2147483647;box-shadow:0 4px 20px rgba(0,0,0,.25);
      transition:transform .15s;user-select:none;font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}
    #__clp_fab:hover{transform:scale(1.08)}
    #__clp_fab.__clp_badge::after{content:attr(data-count);position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;
      border-radius:9px;background:#e53935;color:#fff;font-size:11px;font-weight:600;display:flex;align-items:center;justify-content:center;padding:0 5px}
    #__clp_panel{position:fixed;right:18px;bottom:76px;width:380px;max-height:80vh;background:#fafafa;
      border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.15);z-index:2147483646;
      font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;font-size:14px;color:#1a1a1a;
      overflow:hidden;display:none;flex-direction:column}
    #__clp_panel.__clp_open{display:flex}
    #__clp_titlebar{display:flex;align-items:center;padding:12px 16px;cursor:grab;gap:10px;border-bottom:1px solid #eee}
    #__clp_titlebar:active{cursor:grabbing}
    #__clp_titlebar .__clp_title{flex:1;border:none;background:transparent;font-size:14px;font-weight:600;color:#1a1a1a;
      outline:none;padding:2px 0;font-family:inherit}
    #__clp_titlebar button{width:28px;height:28px;border:none;background:transparent;border-radius:8px;cursor:pointer;
      font-size:14px;color:#999;display:flex;align-items:center;justify-content:center;padding:0}
    #__clp_titlebar button:hover{background:#eee;color:#1a1a1a}
    #__clp_progress-bar{height:2px;background:#eee;flex-shrink:0}
    #__clp_progress-fill{height:100%;background:#1a1a1a;width:0%;transition:width .3s}
    #__clp_stats{padding:10px 16px 6px;font-size:12px;color:#999}
    #__clp_stats span{color:#1a1a1a;font-weight:500}
    #__clp_list{flex:1;overflow-y:auto;padding:2px 8px;min-height:40px}
    #__clp_list::-webkit-scrollbar{width:4px}
    #__clp_list::-webkit-scrollbar-thumb{background:#ddd;border-radius:2px}
    .__clp_empty{text-align:center;padding:40px 20px;color:#bbb;font-size:13px}
    .__clp_step{display:flex;align-items:center;padding:10px 12px;border-radius:10px;transition:background .1s;gap:10px}
    .__clp_step:hover{background:#f2f2f2}
    .__clp_step input[type=checkbox]{width:16px;height:16px;accent-color:#1a1a1a;flex-shrink:0;cursor:pointer}
    .__clp_step .__clp_desc{flex:1;font-size:13px;line-height:1.5;word-break:break-word;cursor:text}
    .__clp_step.__clp_done .__clp_desc{text-decoration:line-through;color:#bbb}
    .__clp_step .__clp_ops{display:flex;gap:1px;opacity:0;transition:opacity .15s;flex-shrink:0}
    .__clp_step:hover .__clp_ops{opacity:1}
    .__clp_step .__clp_ops button{width:24px;height:24px;border:none;background:transparent;border-radius:6px;cursor:pointer;font-size:11px;color:#ccc;padding:0}
    .__clp_step .__clp_ops button:hover{background:#e5e5e5;color:#666}
    .__clp_step .__clp_ops button.__clp_del:hover{background:#ffebee;color:#e53935}
    #__clp_input-row{display:flex;padding:10px 14px 8px;border-top:1px solid #eee;gap:8px}
    #__clp_input-row input{flex:1;border:none;background:#f2f2f2;border-radius:10px;padding:9px 12px;font-size:13px;outline:none;font-family:inherit}
    #__clp_input-row input:focus{background:#eaeaea}
    #__clp_voice-area{border-top:1px solid #eee;padding:14px;background:#fcfcfc}
    #__clp_voice-controls{display:flex;gap:8px;align-items:center;margin-bottom:10px;font-size:12px;color:#666}
    #__clp_voice-controls label{display:flex;align-items:center;gap:4px;cursor:pointer}
    #__clp_voice-controls input{cursor:pointer}
    #__clp_voice-body{display:flex;align-items:center;gap:14px}
    #__clp_voice-left{display:flex;gap:10px;flex-shrink:0}
    .__clp_vbtn{width:58px;height:58px;border-radius:50%;border:none;background:linear-gradient(145deg,#6366f1,#4f46e5);color:#fff;
      font-size:22px;cursor:pointer;transition:all .15s;box-shadow:0 4px 14px rgba(79,70,229,.4);
      display:flex;align-items:center;justify-content:center;font-family:inherit;padding:0}
    .__clp_vbtn:hover{transform:scale(1.05)}
    .__clp_vbtn.__clp_stop{width:auto;border-radius:28px;padding:0 18px;background:linear-gradient(145deg,#e53935,#c62828);
      font-size:13px;font-weight:600;box-shadow:0 4px 14px rgba(229,57,53,.5);animation:__clp_pulse 1s infinite}
    .__clp_vbtn.__clp_stop:hover{background:#b71c1c}
    #__clp_voice-start.__clp_recording{animation:__clp_pulse 1.2s infinite;background:linear-gradient(145deg,#e53935,#c62828);
      box-shadow:0 4px 18px rgba(229,57,53,.5)}
    @keyframes __clp_pulse{0%,100%{transform:scale(1);box-shadow:0 4px 14px rgba(229,57,53,.5)}50%{transform:scale(1.08);box-shadow:0 4px 24px rgba(229,57,53,.8)}}
    #__clp_voice-right{flex:1;min-width:0}
    #__clp_voice-text{font-size:13px;color:#1a1a1a;line-height:1.5;word-break:break-word;max-height:72px;overflow-y:auto;font-weight:500}
    #__clp_voice-text.__clp_empty{color:#bbb;font-weight:400;font-style:italic}
    #__clp_voice-hint{font-size:11px;color:#999;margin-top:6px}
    #__clp_voice-hint.__clp_ok{color:#4caf50}
    #__clp_voice-hint.__clp_err{color:#e53935}
    #__clp_recording-bar{display:none;background:#e53935;color:#fff;font-size:12px;padding:5px 14px;align-items:center;gap:8px}
    #__clp_recording-bar.__clp_show{display:flex}
    .__clp_rec-dot{width:8px;height:8px;border-radius:50%;background:#fff;animation:__clp_blink .8s infinite}
    @keyframes __clp_blink{0%,100%{opacity:1}50%{opacity:.3}}
    #__clp_tools{display:flex;padding:6px 14px 10px;gap:6px;border-top:1px solid #eee}
    #__clp_tools button{flex:1;border:none;background:transparent;border-radius:8px;cursor:pointer;font-size:11px;color:#888;padding:7px 4px;font-family:inherit}
    #__clp_tools button:hover{background:#f0f0f0;color:#1a1a1a}
    #__clp_toast{position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:#1a1a1a;color:#fff;padding:9px 18px;
      border-radius:18px;font-size:12px;opacity:0;transition:opacity .2s;pointer-events:none;z-index:2147483648;font-family:inherit;max-width:300px;text-align:center}
    #__clp_toast.__clp_show{opacity:1}
    #__clp_confirm-mask{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:2147483649;display:none;align-items:center;justify-content:center}
    #__clp_confirm-mask.__clp_show{display:flex}
    #__clp_confirm{background:#fff;border-radius:14px;padding:20px 22px;max-width:380px;width:calc(100% - 40px);box-shadow:0 20px 60px rgba(0,0,0,.25);font-size:13px}
    #__clp_confirm h4{margin:0 0 10px;font-size:14px;font-weight:600}
    #__clp_confirm .__clp_actions{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}
    #__clp_confirm .__clp_actions button{border:none;padding:7px 16px;border-radius:8px;cursor:pointer;font-size:12px;font-weight:500;font-family:inherit}
    #__clp_confirm .__clp_yes{background:#1a1a1a;color:#fff}
    #__clp_confirm .__clp_no{background:#eee;color:#666}
  `;

  // 注入样式
  var styleEl = document.createElement('style');
  styleEl.textContent = CSS;
  (document.head || document.documentElement).appendChild(styleEl);

  // ========== 2. 状态 ==========
  var state = { title: '清单', steps: [] };
  var SK = '__clp_data_v1';
  function load(){
    try {
      var v = (typeof GM_getValue !== 'undefined') ? GM_getValue(SK, null) : localStorage.getItem(SK);
      if (v) { state = JSON.parse(v); if (!state.steps) state.steps = []; }
    } catch(e) {}
  }
  function save(){
    try {
      var j = JSON.stringify(state);
      if (typeof GM_setValue !== 'undefined') GM_setValue(SK, j);
      localStorage.setItem(SK, j);
    } catch(e) {}
  }
  load();

  // ========== 3. DOM ==========
  document.body.appendChild(Object.assign(document.createElement('div'), {id:'__clp_fab', textContent:'📋'}));
  var panel = document.createElement('div');
  panel.id = '__clp_panel';
  panel.innerHTML =
    '<div id="__clp_titlebar"><input class="__clp_title" value="清单"><button id="__clp_close">✕</button></div>' +
    '<div id="__clp_recording-bar"><span class="__clp_rec-dot"></span><span id="__clp_rec-text">正在录音...</span></div>' +
    '<div id="__clp_progress-bar"><div id="__clp_progress-fill"></div></div>' +
    '<div id="__clp_stats"><span id="__clp_done">0</span>/<span id="__clp_total">0</span> · <span id="__clp_pct">0</span>%</div>' +
    '<div id="__clp_list"></div>' +
    '<div id="__clp_input-row"><input id="__clp_input" placeholder="回车添加..."><button id="__clp_add-btn">添加</button></div>' +
    '<div id="__clp_voice-area">' +
      '<div id="__clp_voice-controls"><label><input type="checkbox" id="__clp_v_auto"> 自动加入</label></div>' +
      '<div id="__clp_voice-body">' +
        '<div id="__clp_voice-left">' +
          '<button id="__clp_voice-start" class="__clp_vbtn">🎙️</button>' +
          '<button id="__clp_voice-stop" class="__clp_vbtn __clp_stop" style="display:none">■ 停止</button>' +
        '</div>' +
        '<div id="__clp_voice-right">' +
          '<div id="__clp_voice-text" class="__clp_empty">（点左侧 🎙️ 开始录音）</div>' +
          '<div id="__clp_voice-hint">需要 HTTPS 或 localhost</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div id="__clp_tools"><button data-act="done_all">全部完成</button><button data-act="reset">重置</button><button data-act="del_done">删完成</button><button data-act="clear">清空</button></div>';
  document.body.appendChild(panel);

  var confirmMask = document.createElement('div');
  confirmMask.id = '__clp_confirm-mask';
  confirmMask.innerHTML =
    '<div id="__clp_confirm">' +
      '<h4>🎙️ 识别到文字 · 预览将加入的步骤</h4>' +
      '<div id="__clp_cf_raw" style="background:#f0f0f0;border-radius:6px;padding:8px;margin:6px 0;font-size:11px;color:#666;max-height:50px;overflow-y:auto;word-break:break-word"></div>' +
      '<div id="__clp_cf_items" style="max-height:220px;overflow-y:auto;border:1px solid #eee;border-radius:8px;margin:6px 0"></div>' +
      '<div style="display:flex;gap:6px;margin-top:8px">' +
        '<input id="__clp_cf_add" placeholder="+ 手动添加..." style="flex:1;border:1px solid #ddd;border-radius:6px;padding:6px 10px;font-size:12px;outline:none">' +
        '<button id="__clp_cf_addbtn" style="border:none;background:#1a1a1a;color:#fff;border-radius:6px;padding:6px 14px;font-size:12px;cursor:pointer">加</button>' +
      '</div>' +
      '<div class="__clp_actions"><button class="__clp_no" id="__clp_cf_no">取消</button><button class="__clp_yes" id="__clp_cf_yes">✅ 加入勾选的步骤</button></div>' +
    '</div>';
  document.body.appendChild(confirmMask);

  var toastEl = document.createElement('div');
  toastEl.id = '__clp_toast';
  document.body.appendChild(toastEl);

  var $ = function(sel){ return panel.querySelector(sel); };
  var listEl = $('#__clp_list'), inputEl = $('#__clp_input'), titleEl = panel.querySelector('.__clp_title');
  var doneEl = $('#__clp_done'), totalEl = $('#__clp_total'), pctEl = $('#__clp_pct'), progFill = $('#__clp_progress-fill');
  var vStartBtn = $('#__clp_voice-start'), vStopBtn = $('#__clp_voice-stop');
  var vTextEl = $('#__clp_voice-text'), vHintEl = $('#__clp_voice-hint');
  var recBar = $('#__clp_recording-bar');
  var vAutoCk = $('#__clp_v_auto');

  // ========== 4. Toast ==========
  function showToast(msg){ toastEl.textContent = msg; toastEl.classList.add('__clp_show'); setTimeout(function(){ toastEl.classList.remove('__clp_show'); }, 2500); }

  // ========== 5. 渲染 ==========
  function esc(s){ return String(s||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function render(){
    state.title = titleEl.value || '清单';
    save();
    var done = 0; for(var i=0;i<state.steps.length;i++) if(state.steps[i].done) done++;
    var total = state.steps.length, pct = total ? Math.round(done/total*100) : 0;
    doneEl.textContent = done; totalEl.textContent = total; pctEl.textContent = pct;
    progFill.style.width = pct + '%';
    var fab = document.getElementById('__clp_fab');
    if (total>0 && done<total) { fab.classList.add('__clp_badge'); fab.dataset.count = done; } else fab.classList.remove('__clp_badge');
    if (total === 0) { listEl.innerHTML = '<div class="__clp_empty">暂无步骤 · 回车添加 · 或点 🎙️</div>'; return; }
    var html = '';
    for (var i=0;i<state.steps.length;i++) {
      var s = state.steps[i];
      html += '<div class="__clp_step '+(s.done?'__clp_done':'')+'" data-idx="'+i+'">' +
        '<input type="checkbox" '+(s.done?'checked':'')+' data-act="toggle">' +
        '<div class="__clp_desc" contenteditable="true">'+esc(s.desc)+'</div>' +
        '<div class="__clp_ops"><button data-act="del">✕</button></div></div>';
    }
    listEl.innerHTML = html;
  }

  // ========== 6. 事件 ==========
  listEl.addEventListener('click', function(e){
    var btn = e.target.closest('[data-act]'); if (!btn) return;
    var stepEl = e.target.closest('.__clp_step'); if (!stepEl) return;
    var idx = parseInt(stepEl.dataset.idx), act = btn.dataset.act;
    if (act==='toggle') state.steps[idx].done = !state.steps[idx].done;
    else if (act==='del') state.steps.splice(idx,1);
    save(); render();
  });
  listEl.addEventListener('blur', function(e){
    if (e.target.matches && e.target.matches('[contenteditable]')) {
      var stepEl = e.target.closest('.__clp_step'), idx = parseInt(stepEl.dataset.idx), v = e.target.textContent.trim();
      if (v && state.steps[idx]) { state.steps[idx].desc = v; save(); }
    }
  }, true);
  inputEl.addEventListener('keydown', function(e){
    if (e.key==='Enter') { e.preventDefault(); var v=inputEl.value.trim(); if(v){ state.steps.push({desc:v,done:false,note:''}); inputEl.value=''; save(); render(); } }
  });
  $('#__clp_add-btn').addEventListener('click', function(){ inputEl.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'})); inputEl.focus(); });
  titleEl.value = state.title;
  document.getElementById('__clp_fab').addEventListener('click', function(){ panel.classList.toggle('__clp_open'); });
  $('#__clp_close').addEventListener('click', function(){ panel.classList.remove('__clp_open'); });

  // ========== 7. 底部工具栏 ==========
  panel.querySelector('#__clp_tools').addEventListener('click', function(e){
    var btn = e.target.closest('button[data-act]'); if (!btn) return;
    var act = btn.dataset.act;
    if (act==='done_all') { for(var i=0;i<state.steps.length;i++) state.steps[i].done=true; save(); render(); showToast('✅ 全部完成'); }
    else if (act==='reset') { for(var i=0;i<state.steps.length;i++) state.steps[i].done=false; save(); render(); showToast('🔄 已重置'); }
    else if (act==='del_done') { var n=0; for(var i=state.steps.length-1;i>=0;i--) if(state.steps[i].done){state.steps.splice(i,1);n++;} save(); render(); showToast('🗑️ 删除 '+n+' 条'); }
    else if (act==='clear') { state.steps=[]; save(); render(); showToast('🗑️ 已清空'); }
  });

  // ========== 8. 确认弹窗逻辑 ==========
  function splitIntoItems(text){
    var items = text.split(/[，。！？、;；\n]/).map(function(s){return s.trim();}).filter(function(s){return s.length > 0 && s.length <= 80;});
    return items.length ? items : [text.trim()];
  }
  function addPreviewItem(text){
    var list = confirmMask.querySelector('#__clp_cf_items');
    var div = document.createElement('div');
    div.className = '__clp_cf_item';
    div.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid #f0f0f0;font-size:13px';
    div.innerHTML = '<input type="checkbox" checked style="accent-color:#1a1a1a"><span contenteditable="true" style="flex:1;outline:none;word-break:break-all">'+esc(text)+'</span><button data-cf-del style="border:none;background:transparent;color:#ccc;cursor:pointer;font-size:14px;padding:2px 6px">✕</button>';
    list.appendChild(div);
  }
  function showConfirmAdd(text){
    confirmMask.querySelector('#__clp_cf_raw').textContent = text;
    confirmMask.querySelector('#__clp_cf_items').innerHTML = '';
    var items = splitIntoItems(text);
    for (var i=0;i<items.length;i++) addPreviewItem(items[i]);
    confirmMask.classList.add('__clp_show');
  }

  confirmMask.querySelector('#__clp_cf_yes').addEventListener('click', function(){
    var rows = confirmMask.querySelectorAll('.__clp_cf_item');
    var added = 0;
    rows.forEach(function(row){
      var ck = row.querySelector('input[type=checkbox]');
      var span = row.querySelector('[contenteditable]');
      if (ck && ck.checked && span) {
        var v = span.textContent.trim();
        if (v) { state.steps.push({desc:v,done:false,note:''}); added++; }
      }
    });
    confirmMask.classList.remove('__clp_show');
    if (added > 0) { save(); render(); showToast('✅ 加入 '+added+' 步'); }
    else showToast('没有勾选');
  });
  confirmMask.querySelector('#__clp_cf_no').addEventListener('click', function(){ confirmMask.classList.remove('__clp_show'); });
  confirmMask.addEventListener('click', function(e){ if(e.target===confirmMask) confirmMask.classList.remove('__clp_show'); });
  confirmMask.querySelector('#__clp_cf_items').addEventListener('click', function(e){ if (e.target.matches('[data-cf-del]')) e.target.closest('.__clp_cf_item').remove(); });
  confirmMask.querySelector('#__clp_cf_addbtn').addEventListener('click', function(){
    var inp = confirmMask.querySelector('#__clp_cf_add'); var v = inp.value.trim(); if (!v) return;
    addPreviewItem(v); inp.value = '';
  });
  confirmMask.querySelector('#__clp_cf_add').addEventListener('keydown', function(e){ if (e.key==='Enter') confirmMask.querySelector('#__clp_cf_addbtn').click(); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape' && confirmMask.classList.contains('__clp_show')) confirmMask.classList.remove('__clp_show'); });

  // ========== 9. 语音 ==========
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var recog = null, isRecording = false, userStopped = false, restartTimer = null;
  var allFinalText = '', lastInterimText = '', sessionItems = {};

  function startRecog(){
    recog = new SR();
    recog.lang = 'zh-CN'; recog.continuous = true; recog.interimResults = true;
    recog.onstart = function(){
      isRecording = true; vStartBtn.classList.add('__clp_recording'); vStopBtn.style.display = 'inline-flex';
      vTextEl.classList.remove('__clp_empty'); vTextEl.textContent = '正在录音...';
      vHintEl.textContent = '🔴 录音中 · 点 ■ 停止'; recBar.classList.add('__clp_show');
    };
    recog.onresult = function(e){
      var interim = '';
      for (var i=e.resultIndex;i<e.results.length;i++){
        var t = e.results[i][0].transcript.trim();
        if (e.results[i].isFinal) { if (t && !sessionItems[t]) { sessionItems[t] = true; allFinalText += (allFinalText ? ' ' : '') + t; } }
        else interim += t;
      }
      lastInterimText = interim;
      vTextEl.textContent = (allFinalText + (interim ? ' ' + interim : '')).trim();
    };
    recog.onerror = function(e){
      if (e.error==='not-allowed' || e.error==='service-not-allowed') { showToast('⚠️ 麦克风权限被拒绝'); userStopped=true; }
    };
    recog.onend = function(){
      if (lastInterimText.trim() && !sessionItems['__interim_last__']) { sessionItems['__interim_last__']=true; allFinalText += (allFinalText?' ':'') + lastInterimText.trim(); }
      if (userStopped) { finishRecog(); return; }
      restartTimer = setTimeout(function(){ try{ recog.start(); sessionItems = {}; lastInterimText = ''; } catch(e){} }, 0);
    };
  }

  function startRecording(){
    if (isRecording) return;
    userStopped = false; allFinalText = ''; lastInterimText = ''; sessionItems = {};
    vTextEl.classList.remove('__clp_empty'); vTextEl.textContent = '准备中...'; vHintEl.textContent = '🔄 启动语音...';
    if (!SR) { vHintEl.textContent = '⚠️ 浏览器不支持语音'; vHintEl.className = '__clp_err'; return; }
    if (!recog) startRecog();
    try { recog.start(); } catch(e){ setTimeout(function(){ try{ recog.start(); }catch(err){} }, 300); }
  }

  function finishRecog(){
    isRecording = false; vStartBtn.classList.remove('__clp_recording'); vStopBtn.style.display = 'none';
    recBar.classList.remove('__clp_show');
    if (restartTimer) { clearTimeout(restartTimer); restartTimer = null; }
    if (recog) { try { recog.stop(); } catch(e){} }
    var totalText = allFinalText.trim().replace(/\s+/g, ' ').trim();
    if (!totalText) { vHintEl.textContent = '⚠️ 没识别到文字'; return; }
    vHintEl.textContent = '✅ 录音结束'; vTextEl.textContent = totalText;
    if (vAutoCk.checked) {
      var items = splitIntoItems(totalText);
      for (var i=0;i<items.length;i++) state.steps.push({desc:items[i],done:false,note:''});
      save(); render(); showToast('✅ 自动加入 '+items.length+' 步');
    } else {
      showConfirmAdd(totalText);
    }
    allFinalText = ''; lastInterimText = ''; sessionItems = {};
  }

  vStartBtn.addEventListener('click', startRecording);
  vStopBtn.addEventListener('click', function(){ userStopped = true; finishRecog(); });

  // ========== 10. 启动 ==========
  render();
  setTimeout(function(){
    var err = SR ? null : '浏览器不支持 Web Speech';
    if (!err && location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') err = '需要 HTTPS 或 localhost';
    if (err) { vHintEl.textContent = '⚠️ '+err; vHintEl.className = '__clp_err'; }
    else { vHintEl.textContent = '✅ 语音可用 · 点 🎙️'; vHintEl.className = '__clp_ok'; }
  }, 500);

})();
