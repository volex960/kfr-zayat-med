/* تسجيل الدخول — Firebase Auth (جوجل، جت هاب، إيميل وباسورد) */
(function () {
  var cfg = {apiKey:"AIzaSyDIVZ14AOaeOTT2jDZb6IVBKANl73OayPw",authDomain:"kzmed-directory.firebaseapp.com",projectId:"kzmed-directory",storageBucket:"kzmed-directory.firebasestorage.app",messagingSenderId:"834132001116",appId:"1:834132001116:web:79e373d55156496a294199"};
  function load(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
  var css='#kzAuthBtn{position:fixed;inset-inline-start:16px;bottom:16px;z-index:9998;display:flex;align-items:center;gap:8px;background:#0e8a5f;color:#fff;border:0;border-radius:999px;padding:11px 18px;font:700 14px Tajawal,Tahoma,Arial,sans-serif;box-shadow:0 8px 24px rgba(14,138,95,.32);cursor:pointer}'
   +'#kzAuthBtn .dot{width:8px;height:8px;border-radius:50%;background:#bff3dc}'
   +'#kzAuthMask{position:fixed;inset:0;background:rgba(9,32,25,.55);z-index:9999;display:none;align-items:center;justify-content:center;padding:16px}'
   +'#kzAuthMask.on{display:flex}'
   +'#kzAuthCard{background:#fff;border-radius:20px;max-width:420px;width:100%;padding:22px;font-family:Tajawal,Tahoma,Arial,sans-serif;color:#173d2f;direction:rtl;max-height:92vh;overflow:auto}'
   +'#kzAuthCard h2{margin:0 0 4px;font-size:20px}#kzAuthCard p.sub{margin:0 0 16px;color:#5b7469;font-size:13.5px}'
   +'.kzBtn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:12px;border-radius:12px;border:1px solid #dbe7e1;background:#fff;color:#173d2f;font:700 14px Tajawal,Tahoma,Arial,sans-serif;cursor:pointer;margin-bottom:10px}'
   +'.kzBtn.primary{background:#0e8a5f;color:#fff;border-color:#0e8a5f}.kzBtn svg{flex:0 0 18px}'
   +'.kzOr{display:flex;align-items:center;gap:10px;color:#8aa196;font-size:12px;margin:14px 0}.kzOr:before,.kzOr:after{content:"";flex:1;height:1px;background:#e3efe8}'
   +'#kzAuthCard input{width:100%;padding:11px 13px;border:1px solid #dbe7e1;border-radius:12px;margin-bottom:9px;font:inherit;box-sizing:border-box}'
   +'#kzAuthErr{color:#8a2b2b;font-size:13px;min-height:18px;margin:6px 0}'
   +'#kzAuthClose{background:none;border:0;color:#5b7469;font-size:13px;cursor:pointer;text-decoration:underline;padding:0;margin-top:6px}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var btn=document.createElement('button');btn.id='kzAuthBtn';btn.type='button';
  btn.innerHTML='<span class="dot" style="width:8px;height:8px;border-radius:50%;background:#bff3dc;display:inline-block"></span><span id="kzWho">دخول</span>';
  document.body.appendChild(btn);
  var mask=document.createElement('div');mask.id='kzAuthMask';
  mask.innerHTML='<div id="kzAuthCard"><h2>تسجيل الدخول</h2><p class="sub">ادخل عشان تضيف مكانك للدليل وتتابع طلباتك. التصفح متاح من غير تسجيل.</p>'
   +'<button class="kzBtn" id="kzGoogle"><svg viewBox="0 0 48 48" width="18" height="18"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.2 0 24 0 14.6 0 6.4 5.4 2.5 13.2l7.8 6.1C12.2 13.2 17.6 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-2.8-.4-4.1H24v8.1h12.5c-.3 2-1.6 5-4.6 7l7.1 5.5c4.2-3.9 6.9-9.6 6.9-16.5z"/><path fill="#FBBC05" d="M10.3 28.7A14.6 14.6 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.5 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.1-5.5c-2 1.4-4.7 2.3-8.8 2.3-6.4 0-11.8-3.7-13.7-9.8l-7.8 6.1C6.4 42.6 14.6 48 24 48z"/></svg> الدخول بجوجل</button>'
   +'<button class="kzBtn" id="kzGithub"><svg viewBox="0 0 16 16" width="18" height="18" fill="#173d2f"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg> الدخول بجت هاب</button>'
   +'<div class="kzOr">أو</div><input id="kzEmail" type="email" placeholder="الإيميل" autocomplete="email" dir="ltr">'
   +'<input id="kzPass" type="password" placeholder="الباسورد (٦ حروف على الأقل)" autocomplete="current-password">'
   +'<div id="kzAuthErr"></div><button class="kzBtn primary" id="kzSignIn">دخول</button>'
   +'<button id="kzForgot" type="button" style="background:none;border:0;color:#0e8a5f;font:600 13px Tajawal,Tahoma,Arial,sans-serif;cursor:pointer;padding:2px 0 10px;text-decoration:underline">نسيت كلمة المرور؟</button>'
   +'<button class="kzBtn" id="kzSignUp">إنشاء حساب جديد</button><button id="kzAuthClose">إغلاق</button></div>';
  document.body.appendChild(mask);
  var who=document.getElementById('kzWho'),err=document.getElementById('kzAuthErr');
function showErr(m){err.textContent=m||'';err.style.color=(m&&m.indexOf('جاري')===0)?'#0e8a5f':'#8a2b2b';}
  btn.addEventListener('click',function(){ if(window.__kzUser){ if(confirm('تسجيل الخروج؟')) window.__kzAuth.signOut(); } else { mask.classList.add('on'); showErr(''); } });
  document.getElementById('kzAuthClose').addEventListener('click',function(){mask.classList.remove('on');});
  mask.addEventListener('click',function(e){if(e.target===mask)mask.classList.remove('on');});
  load('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js')
   .then(function(){return load('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js');})
   .then(function(){
     if(!firebase.apps.length) firebase.initializeApp(cfg);
var auth=firebase.auth(); auth.languageCode='ar'; window.__kzAuth=auth;
     auth.onAuthStateChanged(function(u){
       window.__kzUser=u||null;
       if(u){who.textContent=(u.displayName||u.email||'حسابي');btn.title=u.email||'';mask.classList.remove('on');}
       else{who.textContent='دخول';btn.title='';}
     });
     function friendly(e){
       var c=(e&&e.code)||'';
       if(c.indexOf('popup-closed')>=0)return 'اتقفلت نافذة الدخول قبل ما تخلص.';
       if(c.indexOf('unauthorized-domain')>=0)return 'الدومين ده مش مصرح بيه في Firebase (لازم يتضاف من الكونسول).';
       if(c.indexOf('operation-not-allowed')>=0)return 'طريقة الدخول دي مش مفعّلة في Firebase لسه.';
       if(c.indexOf('wrong-password')>=0||c.indexOf('invalid-credential')>=0)return 'الإيميل أو الباسورد غلط.';
       if(c.indexOf('email-already-in-use')>=0)return 'الإيميل ده مسجل بالفعل، جرّب تدخل.';
       if(c.indexOf('invalid-email')>=0)return 'الإيميل غير صحيح.';
       if(c.indexOf('weak-password')>=0)return 'الباسورد ضعيف، ٦ حروف على الأقل.';
       if(c.indexOf('account-exists-with-different-credential')>=0)return 'الإيميل ده مسجل بطريقة دخول تانية.';
       if(c.indexOf('user-not-found')>=0)return 'الإيميل ده مش مسجل عندنا. جرّب «إنشاء حساب جديد».';
      if(c.indexOf('too-many-requests')>=0)return 'محاولات كتير في وقت قصير. استنى دقيقة وجرّب تاني.';
      if(c.indexOf('network-request-failed')>=0)return 'النت فصل. اتأكد من الاتصال وجرّب تاني.';
      return 'حصل خطأ ('+(c||'unknown')+'). جرّب تاني.';
     }
     document.getElementById('kzGoogle').addEventListener('click',function(){
showErr('جاري تسجيل الدخول بجوجل…');var p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account',hl:'ar'});
       auth.signInWithPopup(p).catch(function(e){showErr(friendly(e));});
     });
     document.getElementById('kzGithub').addEventListener('click',function(){
showErr('جاري تسجيل الدخول بجت هاب…');auth.signInWithPopup(new firebase.auth.GithubAuthProvider())
     });
     document.getElementById('kzSignIn').addEventListener('click',function(){
       var em=document.getElementById('kzEmail').value.trim(),pw=document.getElementById('kzPass').value;
       if(!em||!pw)return showErr('اكتب الإيميل والباسورد.');
       auth.signInWithEmailAndPassword(em,pw).catch(function(e){showErr(friendly(e));});
     });
     document.getElementById('kzSignUp').addEventListener('click',function(){
       var em=document.getElementById('kzEmail').value.trim(),pw=document.getElementById('kzPass').value;
       if(!em||pw.length<6)return showErr('اكتب إيميل صحيح وباسورد ٦ حروف على الأقل.');
       auth.createUserWithEmailAndPassword(em,pw).catch(function(e){showErr(friendly(e));});
     });
     document.getElementById('kzForgot').addEventListener('click',function(){
       var em=document.getElementById('kzEmail').value.trim();
       if(!em)return showErr('اكتب إيميلك الأول في خانة الإيميل، وبعدين دوس «نسيت كلمة المرور؟».');
       showErr('جاري إرسال لينك إعادة التعيين…');
       auth.sendPasswordResetEmail(em,{url:'https://volex960.github.io/kfr-zayat-med/',handleCodeInApp:false}).then(function(){
         showErr('تم إرسال لينك إعادة التعيين على '+em+'. افتح الرسالة (وشوف الـ Spam كمان) ودوس على اللينك وغيّر الباسورد.');
       }).catch(function(e){showErr(friendly(e));});
     });
   })
   .catch(function(){btn.style.display='none';});
})();
