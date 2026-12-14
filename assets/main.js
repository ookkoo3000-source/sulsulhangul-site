(function(){
  var PHONE = '01020685776';
  var FORM_URL = 'https://formsubmit.co/ajax/ookkoo12@naver.com';
  var hd = document.querySelector('.hd');
  window.addEventListener('scroll', function(){ if(hd) hd.classList.toggle('scrolled', window.scrollY > 10); });

  // reveal on scroll
  var els = document.querySelectorAll('.rv-in');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('vis'); io.unobserve(e.target);} }); }, {threshold:.12});
    els.forEach(function(el){ io.observe(el); });
  } else { els.forEach(function(el){ el.classList.add('vis'); }); }

  // UTM capture (for later form backend)
  var q = new URLSearchParams(location.search);
  ['utm_source','utm_medium','utm_campaign'].forEach(function(k){ if(q.get(k)) try{ sessionStorage.setItem(k, q.get(k)); }catch(e){} });

  // level check
  var LEVELS = [
    {lv:'STEP 0', t:'이제 한글과 친해질 시간이에요', d:'글자보다 먼저 말소리 놀이(음절 박수, 끝말잇기)로 귀를 열어 주는 단계예요. 노래와 그림책으로 즐겁게 시작해요.'},
    {lv:'STEP 1 · 소리 놀이', t:'말소리 감각이 자라고 있어요', d:'낱말을 소리 단위로 쪼개는 힘이 생겼어요. 이제 자음·모음이 어떤 소리를 내는지 놀이로 익히면 돼요.'},
    {lv:'STEP 2 · 자음과 모음', t:'글자의 소리를 알아가는 중이에요', d:'자음·모음 소리를 합쳐 글자를 만드는 연습(ㄱ+ㅏ=가)으로 받침 없는 글자 읽기에 도전할 때예요.'},
    {lv:'STEP 3 · 받침 없는 글자', t:'받침 없는 글자를 읽어요!', d:'이제 ㅇ·ㄴ·ㅁ·ㄹ처럼 소리가 분명한 받침부터 차근차근 시작할 시기예요. 많은 아이가 여기서 한 번 멈춰요.'},
    {lv:'STEP 4 · 받침', t:'받침 글자까지 읽기 시작했어요', d:'소리와 글자가 다른 말(옷이→[오시])과 문장 읽기로 넘어가면 돼요. 읽은 내용을 말로 표현하는 연습도 함께해요.'},
    {lv:'STEP 5 · 문장 읽기', t:'혼자 문장을 읽는 단계예요', d:'이제 소리가 바뀌는 말(옷이→[오시])과 겹받침, 받아쓰기로 넘어가면 돼요. 초1~2 학교 진도와도 맞물려요.'},
    {lv:'STEP 6 · 받아쓰기·문해력', t:'읽기는 탄탄해요!', d:'이제 "읽는 아이"에서 "이해하고 쓰는 아이"로! 받아쓰기, 그림책 질문하기, 짧은 일기 쓰기로 이어가요.'}
  ];
  var qs = document.querySelectorAll('.qs input');
  function upd(){
    var n = 0; qs.forEach(function(i){ if(i.checked) n++; });
    var L = LEVELS[Math.min(n, LEVELS.length-1)];
    var r = document.querySelector('.result'); if(!r) return;
    r.querySelector('.lv').textContent = n === 0 ? '체크해 보세요' : L.lv;
    r.querySelector('h3').textContent = n === 0 ? '우리 아이 한글, 지금 어디쯤일까요?' : L.t;
    r.querySelector('p').textContent = n === 0 ? '왼쪽에서 아이가 할 수 있는 것을 모두 체크하면, 지금 단계와 다음에 할 일을 알려 드려요.' : L.d;
    r.querySelectorAll('.meter i').forEach(function(m, k){ m.classList.toggle('on', k < n); });
  }
  qs.forEach(function(i){ i.addEventListener('change', upd); }); upd();

  // form
  var f = document.getElementById('applyForm');
  var modal = document.getElementById('done');
  if (f) f.addEventListener('submit', function(ev){
    ev.preventDefault();
    var cname = f.cname.value.trim();
    var addr = f.addr.value.trim();
    var tel = f.tel.value.replace(/[^0-9+]/g,'');
    var age = (f.querySelector('input[name=age]:checked')||{}).value;
    var time = (f.querySelector('input[name=time]:checked')||{}).value || '상관없음';
    var ok = true;
    function showErr(id, on){ var e=document.getElementById(id); if(e) e.style.display = on ? 'block':'none'; if(on) ok=false; }
    showErr('e-cname', cname.length < 2);
    showErr('e-addr', addr.length < 2);
    showErr('e-tel', !(/^01[0-9]{8,9}$/.test(tel) || /^\+?[0-9]{8,15}$/.test(tel) && !/^01/.test(tel)));
    showErr('e-age', !age);
    showErr('e-agree', !f.agree.checked);
    if (!ok) return;
    var msg = '[한글 화상수업 무료체험 신청]\n아이 이름: ' + cname + '\n전화번호: ' + tel + '\n사는 곳: ' + addr + '\n아이 나이: ' + age + '\n희망 시간: ' + time + (f.memo.value ? '\n고민: ' + f.memo.value : '');
    var src = ''; try{ src = sessionStorage.getItem('utm_source') || ''; }catch(e){}
    if (src) msg += '\n유입: ' + src;
    var btn = f.querySelector('button[type=submit]'); var label = btn.textContent;
    btn.disabled = true; btn.textContent = '접수 중...';
    function smsFallback(){
      var isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (isMobile) {
        var sep = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? '&' : '?';
        location.href = 'sms:' + PHONE + sep + 'body=' + encodeURIComponent(msg);
      } else {
        alert('접수 중 문제가 생겼어요. 010-2068-5776으로 전화나 문자 주시면 바로 도와드릴게요.');
      }
    }
    // 접수 서버 응답이 느릴 수 있어 요청을 보낸 뒤 바로 완료 창을 띄우고, 실패하면 전화·문자 안내로 대체
    var shown = false;
    setTimeout(function(){ if(!shown){ shown = true; modal.classList.add('show'); f.reset(); btn.disabled = false; btn.textContent = label; } }, 1500);
    fetch(FORM_URL, {
      method: 'POST', keepalive: true,
      headers: {'Content-Type':'application/json','Accept':'application/json'},
      body: JSON.stringify({
        _subject: '[술술한글] 무료 체험 신청 - ' + cname + ' (' + age + ', ' + addr + ')',
        _template: 'table', _captcha: 'false',
        '아이 이름': cname, '부모님 전화번호': tel, '사는 곳': addr, '아이 나이': age, '희망 시간': time,
        '고민': f.memo.value || '-', '유입': src || '직접',
        '신청 페이지': location.href
      })
    }).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return r.ok && String(j.success) !== 'false'; }); })
      .then(function(ok){ if (ok) { if(!shown){ shown = true; modal.classList.add('show'); f.reset(); } } else { modal.classList.remove('show'); smsFallback(); } })
      .catch(function(){ modal.classList.remove('show'); smsFallback(); })
      .then(function(){ btn.disabled = false; btn.textContent = label; });
  });
  document.querySelectorAll('[data-close]').forEach(function(b){ b.addEventListener('click', function(){ modal.classList.remove('show'); }); });
  if(modal){
    modal.addEventListener('click', function(e){ if(e.target===modal) modal.classList.remove('show'); });
    document.addEventListener('keydown', function(e){ if(e.key==='Escape') modal.classList.remove('show'); });
  }
})();
