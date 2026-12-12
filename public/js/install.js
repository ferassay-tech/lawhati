// iPhone/iPad in the browser: ask to install first, because Safari can erase saved progress and the
// installed app has its own separate storage.
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

const SHARE = '<svg viewBox="0 0 24 24"><path d="M12 15V3M8 6.5L12 3l4 3.5M8 10H6v11h12V10h-2"/></svg>';
const ADD = '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>';
const DONE = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

if (ios && !installed) {
  const box = document.createElement('section');
  box.id = 'install';
  box.innerHTML = `<div class="in">
  <div class="demo" aria-hidden="true">
    <div class="bar">${SHARE}</div>
    <div class="sheet"><i></i><b>Add to Home Screen ${ADD}</b><i></i></div>
    <div class="home"><img src="icons/icon-192.png" alt=""></div>
    <div class="tap"></div>
  </div>
  <div class="words">
    <h2>ابدأ بتثبيت اللوحة</h2>
    <p>حتى لا يضيع تقدّم طفلك</p>
    <p lang="en">Install first, so your child's progress isn't lost</p>
    <ol>
      <li>${SHARE}<span>اضغط «مشاركة»، أو ••• ثم «مشاركة»<small lang="en">Tap Share, or ••• then Share</small></span></li>
      <li>${ADD}<span>اختر «إضافة إلى الشاشة الرئيسية»<small lang="en">Choose Add to Home Screen</small></span></li>
      <li>${DONE}<span>افتح «لوحتي» من الشاشة الرئيسية<small lang="en">Open لوحتي from the Home Screen</small></span></li>
    </ol>
    <button type="button">المتابعة بدون تثبيت · Continue anyway</button>
  </div></div>`;
  box.querySelector('button').onclick = () => box.remove();
  document.body.append(box);
}
