import { APP_ORIGIN, WAIT, REWARD, REF_REWARD, REF_MAX } from "./config.js";
export const PAGE = `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>Wolf Boss</title>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alexandria:wght@300;400;500;600;700&family=Montserrat:wght@400;500;600;700&display=swap">
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<style>.scene{object-fit:cover;object-position:50% 0;background:#100e0c}
*{box-sizing:border-box}
body{margin:0;padding:12px 16px 90px;background:#0d1020;color:#fff;font-family:sans-serif;text-align:center}
.card{background:#1d2237;border:1px solid #d4af37;border-radius:16px;padding:10px;margin:8px 0}
.gold{color:#d4af37;font-weight:bold}
#points{font-size:32px}
.scene{display:block;width:100%;max-height:46vh;border-radius:16px}
button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab){width:100%;padding:15px;font-size:18px;font-weight:bold;border:0;border-radius:14px;background:#d4af37;color:#111}
button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab):disabled{opacity:.45}
.row{display:flex;align-items:center;gap:10px;text-align:left}
.row .grow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.row button{width:auto;padding:10px 14px;font-size:15px}
small{color:#a9afc4}
#link{direction:ltr;word-break:break-all;font-size:13px;margin:10px 0}
.page{display:none}
.page.on{display:block}
nav{position:fixed;bottom:0;left:0;right:0;display:flex;background:#161a2c;border-top:1px solid #d4af37;padding:6px}
nav button{background:none;color:#a9afc4;font-size:13px;padding:6px 0}
nav button.on{color:#d4af37;background:#262c46}
/* ستيل سينمائي غامق */
body{background:#050609;color:#d9dde6}
.card{background:linear-gradient(160deg,#12151d,#090a0f);border-color:#262a35;box-shadow:0 6px 16px #000a}
.gold{color:#c9a65c}
.scene{max-height:50vh;margin:0 auto}
button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab){background:linear-gradient(180deg,#8e1d27,#4d0b12);color:#fff;border:1px solid #b3333d;box-shadow:0 8px 18px #000a}
nav{background:#07080c;border-top:1px solid #262a35}
nav button{background:none;border:0;box-shadow:none;color:#6f7585}
nav button.on{background:#14161f;color:#fff}
h3{color:#d9dde6;letter-spacing:1px}
/* الأزرار */
html[lang=ar] button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab),html[lang=ar] h3{letter-spacing:0!important;text-transform:none}
html[lang=ar] :is(p,h3,small,span,div,button,b){unicode-bidi:plaintext}
button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab){position:relative;overflow:hidden;cursor:pointer;letter-spacing:.5px;-webkit-tap-highlight-color:transparent;transition:transform .12s,filter .12s}
button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab):active:not(:disabled){transform:scale(.96);filter:brightness(1.35)}
#btn,#share{display:flex;align-items:center;justify-content:center;gap:10px;min-height:58px;text-transform:uppercase;border-radius:8px;
  background:linear-gradient(180deg,#a3222e,#5c0d15 55%,#350509);border:1px solid #d0414c;
  box-shadow:inset 0 1px 0 #ffffff40,inset 0 -3px 8px #0009,0 0 22px #b3262f55}
#btn:not(:disabled)::after,#share::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:40%;
  background:linear-gradient(100deg,transparent,#ffffff38,transparent);animation:shine 2.8s infinite}
@keyframes shine{55%,100%{left:130%}}
#btn:disabled{opacity:1;background:#10121a;border-color:#2c303b;color:#aab1c2;box-shadow:inset 0 0 18px #000;font-variant-numeric:tabular-nums}
.row button{border-radius:8px;min-width:76px}
.top{position:relative}
.tool{position:absolute;top:10px;width:auto;min-width:44px;height:36px;padding:0 10px;font-size:13px;border-radius:8px;
  background:#0b0d13;border:1px solid #333847;box-shadow:none;color:#d9dde6;display:flex;align-items:center;justify-content:center}
.tool svg,nav svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#mute.off{color:#6f7585}
#mute.off .waves{display:none}
#mute:not(.off) .cross{display:none}
nav{gap:6px;padding:8px}
nav button{display:flex;flex-direction:column;align-items:center;gap:3px;border-radius:10px;font-size:12px;border:1px solid transparent}
nav button.on{border-color:#7d1d26;background:linear-gradient(180deg,#2a0d13,#11090d);box-shadow:0 0 14px #b3262f55}
nav button.on svg{color:#e0525d}
#name{padding:0 56px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* بطاقة اللاعب */
.profile{padding:12px;margin-top:0;border-color:#3a1a22;background:linear-gradient(135deg,#1a1d27,#0b0c11 55%,#21090e)}
.who{display:flex;align-items:center;gap:10px;text-align:left}
.avatar{position:relative;flex:none;width:56px;height:56px;border-radius:50%;padding:2px;background:linear-gradient(135deg,#8fb0d8,#1d212a 50%,#d0414c);box-shadow:0 0 14px #b3262f66}
.avatar span,.avatar img{display:block;width:100%;height:100%;border-radius:50%;background:#0b0d13;object-fit:cover}
.avatar span{line-height:52px;text-align:center;font-size:24px;font-weight:bold}
.avatar img{position:absolute;inset:2px;width:52px;height:52px}
.avatar img[hidden]{display:none}
.info{flex:1;min-width:0}
#name{padding:0;font-size:18px;font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.badge{display:inline-block;margin-top:4px;padding:2px 10px;font-size:12px;border-radius:20px;border:1px solid #7d1d26;background:#2a0d13;color:#ff9aa2}
.tool{position:static;flex:none}
.stats{display:flex;align-items:flex-end;gap:16px;margin-top:10px;padding-top:8px;border-top:1px solid #ffffff12;text-align:left}
#points{font-size:30px;line-height:1.1;font-variant-numeric:tabular-nums}
.progress{flex:1;text-align:right}
.bar{height:7px;margin:6px 0 4px;border-radius:7px;background:#ffffff12;overflow:hidden}
.bar i{display:block;height:100%;width:0;border-radius:7px;background:linear-gradient(90deg,#5c0d15,#e0525d);transition:width .6s}
.scene{max-height:46vh}
/* التنفس */
.breathe{transform-origin:150px 340px;animation:breathe 4s ease-in-out infinite}
@keyframes breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.012,1.028)}}
/* مقاسات التيليفون: كل شي في شاشة وحدة */
html,body{height:100%;overflow:hidden;overscroll-behavior:none;user-select:none;-webkit-user-select:none}
body{display:flex;flex-direction:column;height:var(--tg-viewport-stable-height,100dvh);max-width:480px;margin:0 auto;padding:8px 12px 0}
.profile{flex:none;margin:0 0 8px;padding:10px}
.stats{margin-top:8px;padding-top:6px}
.page.on{flex:1;min-height:0;overflow-y:auto;padding-bottom:8px}
#home.on{display:flex;flex-direction:column;overflow:hidden}
#home .scene{flex:1;min-height:0;width:100%;height:100%;max-height:none}
#status{flex:none;margin:8px 0}
#btn{flex:none}
h3{margin:10px 0}
nav{position:static;flex:none;margin:0 -12px;padding:8px 8px calc(8px + env(safe-area-inset-bottom))}
/* شاشة الترحيب والتحميل */
#splash{position:fixed;inset:0;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;
  background:radial-gradient(circle at 50% 35%,#2a0d13,#050609 65%);transition:opacity .6s}
#splash.hide{opacity:0;pointer-events:none}
#art{width:min(70vw,260px);max-height:42vh}
#art svg{display:block;width:100%;height:100%;max-height:42vh}
#splash h1{margin:0;font-size:34px;letter-spacing:8px;color:#fff;text-shadow:0 0 18px #b3262f}
#splash small{letter-spacing:2px}
#loader{width:min(70vw,260px)}
#loadFill{transition:width .15s linear}
#enter{width:min(70vw,260px);visibility:hidden;text-transform:uppercase;letter-spacing:4px;border-radius:8px;border:1px solid #d0414c;
  background:linear-gradient(180deg,#a3222e,#4d0b12);box-shadow:0 0 22px #b3262f66}
#splash.ready #enter{visibility:visible}
#splash.ready #loader{visibility:hidden}
/* خط عصري */
body,button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab),input{font-family:Alexandria,Montserrat,sans-serif;font-weight:400}
html[lang=ru] body,html[lang=ru] button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab){font-family:Montserrat,sans-serif}
/* المحفظة */
#wallet{flex:none;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:42px;padding:8px;margin:0 0 8px;font-size:14px;border-radius:8px;
  background:#0b0f18;border:1px solid #2d5078;box-shadow:0 0 14px #2d507844;color:#cfe0ff}
#wallet svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round}
#wallet.linked{border-color:#2f7d55;color:#9be5bd}
/* الثيم الغامق */
body{background:#010102;color:#c9ced9}
body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;
  background:radial-gradient(circle at 50% -10%,#1a060a,transparent 45%),repeating-linear-gradient(0deg,#ffffff05 0 1px,transparent 1px 32px),repeating-linear-gradient(90deg,#ffffff05 0 1px,transparent 1px 32px)}
.card{background:linear-gradient(160deg,#0c0d12f2,#050507f2);border:1px solid #ffffff0f;border-radius:18px;box-shadow:inset 0 1px 0 #ffffff0a,0 10px 24px #000}
.profile{border-color:#ffffff12;border-top-color:#6d111a;background:linear-gradient(145deg,#0d0e13,#040405 60%,#12040a)}
.avatar{border-radius:16px;background:linear-gradient(135deg,#3d5475,#08090c 50%,#8a1620);box-shadow:0 0 12px #6d111a55}
.avatar span,.avatar img{border-radius:14px}
.badge{border-radius:6px;border-color:#4d0d14;background:#140608;color:#d9646d;letter-spacing:1px}
.tool{background:#08090c;border-color:#ffffff14;border-radius:12px;color:#aab1bf}
.gold{color:#b99650;text-shadow:none}
small{color:#6f7686}
.bar{background:#ffffff0a;height:5px}
.bar i{background:linear-gradient(90deg,#3a060c,#a8222e)}
#home .scene{filter:drop-shadow(0 10px 22px #000)}
.chips{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0 6px}
#status{margin:0;text-align:left}
.chip{flex:none;padding:3px 10px;border-radius:6px;border:1px solid #ffffff14;background:#08090c;color:#b99650;font-size:13px}
.cycle{flex:none;margin:0 0 8px}
.cycle i{width:0}
#wallet{background:#04060a;border-color:#1a2c44;box-shadow:none;color:#8fa9cc;border-radius:14px;min-height:40px}
#wallet.linked{border-color:#1c4a33;color:#6fbf95}
#btn,#share,#enter{border-radius:16px;background:linear-gradient(180deg,#6e0f19,#2c0408 60%,#170204);border:1px solid #8a1a24;
  box-shadow:inset 0 1px 0 #ffffff1f,0 8px 22px #3a060c88;color:#f0e6e8;letter-spacing:3px}
#btn:disabled{background:#06070a;border-color:#ffffff10;color:#7d8494;box-shadow:none}
.row button{border-radius:10px;background:linear-gradient(180deg,#5c0d15,#220306);border-color:#7a1721;box-shadow:none}
.row button.join{background:#06080d;border-color:#1d3350;color:#8fa9cc}
.actions{display:flex;gap:6px}
nav{margin:0 0 calc(8px + env(safe-area-inset-bottom));padding:6px;border:1px solid #ffffff0f;border-radius:22px;background:#07080bf5;box-shadow:0 -6px 20px #000}
nav button{border-radius:16px}
nav button.on{border-color:#4d0d14;background:#150508;box-shadow:none}
h3{letter-spacing:4px;color:#aab1bf}
#splash{background:radial-gradient(circle at 50% 35%,#16050a,#010102 65%)}
#toast{position:fixed;z-index:9;left:50%;top:12px;transform:translate(-50%,-160%);visibility:hidden;width:max-content;max-width:90%;padding:12px 18px;border-radius:14px;
  background:#0d0608;border:1px solid #8a1a24;box-shadow:0 10px 30px #000;color:#f0e6e8;transition:.35s}
#toast.on{transform:translate(-50%,0);visibility:visible}
/* خط موحد وتنسيق */
body{font-size:14px;line-height:1.5}
b,h1,h3,#name,#points,#btn,.cta,#enter,#share{font-weight:600}
h3{font-size:13px;letter-spacing:3px;text-transform:uppercase;margin:18px 0 8px}
small{font-size:11px;font-weight:400}
#btn,#share{font-size:15px;letter-spacing:2px}
.row button,.tool{font-size:12px;font-weight:500}
#status{font-size:13px}
nav button{font-size:11px;font-weight:500}
.head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;text-align:left;margin-bottom:10px}
.head b{font-size:15px}
.cta{min-height:46px;padding:10px;margin-top:10px;font-size:13px;letter-spacing:1px;border-radius:12px;background:linear-gradient(180deg,#6e0f19,#2c0408);border:1px solid #8a1a24;color:#f0e6e8}
.cta:disabled{opacity:1;background:#08090c;border-color:#ffffff10;color:#6f7686}
#week{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.day{display:flex;flex-direction:column;align-items:center;padding:7px 2px;border-radius:10px;background:#08090c;border:1px solid #ffffff10}
.day:last-child{grid-column:span 2;border-color:#4a3d1c}
.day b{font-size:15px;color:#b99650}
.day.done{background:#0b1a12;border-color:#1c4a33}
.day.done b{color:#6fbf95}
.day.next{border-color:#a8222e;background:#1a070a;box-shadow:0 0 12px #6d111a66}
.wheelBox{position:relative;width:min(68vw,240px);aspect-ratio:1;margin:6px auto 0}
#wheel{position:absolute;inset:0;border-radius:50%;border:5px solid #1b1d25;box-shadow:0 0 0 1px #8a1a24,0 10px 30px #000;
  background:conic-gradient(#4d0b13 0 45deg,#0d0f15 0 90deg,#4d0b13 0 135deg,#0d0f15 0 180deg,#4d0b13 0 225deg,#0d0f15 0 270deg,#4d0b13 0 315deg,#0d0f15 0);
  transition:transform 4s cubic-bezier(.12,.7,.1,1)}
#wheel span{position:absolute;inset:0;display:flex;justify-content:center;padding-top:9%;font-weight:700;font-size:16px;color:#e8d7a8}
.pointer{position:absolute;z-index:2;left:50%;top:-6px;margin-left:-10px;border:10px solid transparent;border-top:18px solid #e8d7a8;border-bottom:0}
.hub{position:absolute;left:50%;top:50%;width:48px;height:48px;margin:-24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;background:#050609;border:2px solid #8a1a24;color:#e8d7a8}
/* شاشة الترحيب */
#splash{justify-content:space-between;gap:8px;padding:calc(20px + env(safe-area-inset-top)) 24px calc(20px + env(safe-area-inset-bottom))}
#art{flex:1;min-height:0;width:100%;max-height:52vh}
#art svg{max-height:100%}
#splash h1{margin:0;font-size:34px;font-weight:700;letter-spacing:6px}
#splash h1 em{font-style:normal;color:#c32b38}
#splash p{margin:0;font-size:13px;color:#8b92a3;letter-spacing:1px}
.features{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
.features span{padding:5px 12px;font-size:11px;border-radius:20px;border:1px solid #ffffff14;background:#0a0b10;color:#c9ced9}
.foot{width:100%;max-width:300px;height:76px;display:grid;align-items:center;justify-items:center}
.foot>*{grid-area:1/1}
#loader,#enter{width:100%}
/* الإحالات */
.duo{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.duo .card{margin:4px 0}
.big{font-size:26px;font-weight:700}
/* المتصدرين */
.season{position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;gap:0;padding:7px;border-top-color:#8a1a24;background:radial-gradient(circle at 50% 0,#3a0d14,transparent 70%),linear-gradient(160deg,#17070a,#050507)}
.cup{position:absolute;left:14px;top:50%;margin-top:-15px;width:30px;height:30px;fill:none;stroke:#d9b45a;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 8px #d9b45a88)}
#timer{font-size:24px;font-weight:700;letter-spacing:2px;color:#f0e6e8;font-variant-numeric:tabular-nums}
.pic{position:relative;flex:none;display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;overflow:hidden;font-size:15px;font-weight:700;color:#e6e8ee;background:linear-gradient(145deg,#2a3142,#12070a)}
.pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#podium{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;align-items:end;margin:30px 0 10px;padding:0 2px}
.spot{display:flex;flex-direction:column;align-items:center;min-width:0}
.face{position:relative;margin-bottom:12px}
.face .pic{width:62px;height:62px;font-size:24px;border:2px solid var(--c);box-shadow:0 0 18px -2px var(--c)}
.medal{position:absolute;left:50%;bottom:-9px;transform:translateX(-50%);display:flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;font-size:11px;font-weight:700;background:#050609;border:2px solid currentColor}
.spot .who-name{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:#e6e8ee;margin-bottom:6px}
.step{width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:14px 14px 4px 4px;border:1px solid #ffffff12;border-top:2px solid currentColor;background:linear-gradient(180deg,#171a22,#050507)}
.step b{font-size:17px;color:#f0f2f6}
.spot small.prize{color:#b99650}
.first{order:2;--c:#d9b45a;color:var(--c)}
.first .step{height:86px;background:linear-gradient(180deg,#2a2110,#060504)}
.first .face .pic{width:80px;height:80px;font-size:30px}
.first .face::before{content:"";position:absolute;left:50%;top:-20px;width:34px;height:18px;margin-left:-17px;background:#d9b45a;clip-path:polygon(0 100%,0 15%,25% 55%,50% 0,75% 55%,100% 15%,100% 100%)}
.second{order:1;--c:#aab6c8;color:var(--c)}
.second .step{height:68px}
.third{order:3;--c:#b87a4e;color:var(--c)}
.third .step{height:56px}
.line small{padding:1px 8px;border-radius:20px;color:#d9b45a;background:#d9b45a14}
.line small:empty{display:none}
.line{display:flex;align-items:center;gap:10px;text-align:left;padding:7px 12px;margin:5px 0;border-radius:14px;background:linear-gradient(90deg,#0e1016,#07080b);border:1px solid #ffffff0d}
.line .no{width:20px;text-align:center;color:#6f7686;font-weight:700}
.line .grow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.line b{min-width:34px;text-align:right}
.me{position:sticky;bottom:0;display:flex;justify-content:space-between;border-color:#8a1a24;background:#14060a}
/* مقاسات التيليفون */
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{padding:8px 10px 0}
.profile{padding:10px;margin-bottom:8px;border-radius:16px}
.who{gap:8px}
.avatar{width:44px;height:44px;border-radius:14px}
.avatar span,.avatar img{border-radius:12px}
.avatar span{line-height:40px;font-size:18px}
.avatar img{width:40px;height:40px}
#name{font-size:15px;line-height:1.3}
.badge{margin-top:2px;padding:0 8px;font-size:10px}
.score{flex:none;text-align:right;line-height:1.1}
.score #points{font-size:22px}
.score small{font-size:9px;letter-spacing:1px}
.tool{width:34px;min-width:34px;height:34px;padding:0;font-size:12px;font-weight:600}
.tool svg{width:18px;height:18px}
.profile>.bar{margin:9px 0 3px}
.meta{display:flex;justify-content:space-between;gap:8px}
#home .scene{border-radius:20px}
.chips{margin:6px 0 4px}
.cycle{margin-bottom:6px}
#wallet{min-height:40px;margin-bottom:6px}
#btn{min-height:54px;padding:12px}
nav{margin-bottom:calc(6px + env(safe-area-inset-bottom));padding:5px}
nav button{min-width:0;flex:1;padding:6px 0}
@media (max-height:600px){
  .meta{display:none}
  #wallet{min-height:34px;padding:5px}
  #btn{min-height:46px;padding:8px}
  nav button span{display:none}
}
/* قائمة اللغات */
#langMenu{position:fixed;z-index:8;top:62px;right:max(14px,calc(50% - 226px));display:flex;flex-direction:column;gap:4px;width:150px;padding:6px;border-radius:14px;background:#0b0c11;border:1px solid #ffffff1f;box-shadow:0 14px 34px #000}
#langMenu[hidden]{display:none}
#langMenu button{min-height:40px;padding:8px;font-size:13px;border-radius:10px;background:transparent;border:1px solid transparent;box-shadow:none;color:#c9ced9}
#langMenu button.on{background:#1a070a;border-color:#8a1a24;color:#fff}
/* شاشة الترحيب */
#splash{justify-content:center;gap:14px;padding:24px;background:radial-gradient(circle at 50% 38%,#1c060b,#010102 62%)}
.emblem{position:relative;width:min(62vw,36vh,260px);aspect-ratio:1}
#art{position:absolute;inset:9px;width:auto;height:auto;max-height:none;border-radius:50%;overflow:hidden;background:#030407}
#art svg{width:100%;height:100%;max-height:none}
.ring{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 25%,#8fb0d8 40%,transparent 50% 75%,#b3262f 90%,transparent);animation:spin 2.4s linear infinite;
  -webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2px));mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2px))}
@keyframes spin{to{transform:rotate(360deg)}}
#splash h1{margin:10px 0 0;font-size:32px;letter-spacing:8px;text-indent:8px;animation:rise .8s both}
.rule{width:120px;height:2px;background:linear-gradient(90deg,transparent,#b3262f,transparent)}
#splash p{font-size:12px;letter-spacing:3px;text-transform:uppercase;animation:rise .8s .25s both}
html[lang=ar] #splash p{letter-spacing:0}
@keyframes rise{from{opacity:0;transform:translateY(10px)}}
#loader{width:min(60vw,220px);margin-top:18px;visibility:visible}
/* الحركة */
.page.on{animation:enter .28s ease-out}
@keyframes enter{from{opacity:0;transform:translateY(8px)}}
button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab):not(:disabled):active{transform:scale(.97)}
.coin{position:fixed;z-index:9;width:16px;height:16px;margin:-8px;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 35% 30%,#fff0c2,#d9b45a 50%,#7a5b1c);box-shadow:0 0 10px #d9b45a99}
.gain{position:fixed;z-index:9;left:0;right:0;top:55%;text-align:center;font-size:34px;color:#e8c878;text-shadow:0 0 18px #d9b45a88;pointer-events:none;animation:lift 1.3s ease-out forwards}
@keyframes lift{0%{opacity:0;transform:translateY(20px)}20%{opacity:1}100%{opacity:0;transform:translateY(-60px)}}
/* كي يكمل الحفر: الإطار والزر ينبضو */
#home.ripe .scene{animation:ripe 1.6s ease-in-out infinite}
@keyframes ripe{50%{box-shadow:0 0 12px #d9b45a88;border-color:#d9b45a}}
#home.ripe #btn{animation:beat 1.2s ease-in-out infinite}
@keyframes beat{50%{transform:scale(1.025);box-shadow:0 0 24px #b3262f99}}
/* وقت الحفر: خط التقدم يلمع */
.cycle i{position:relative;overflow:hidden}
#home.working .cycle i::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,#ffffff99,transparent);animation:sweep 1.8s linear infinite}
@keyframes sweep{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
#home.working #btn{font-variant-numeric:tabular-nums;letter-spacing:4px}
@media (prefers-reduced-motion:reduce){.page.on,#home.ripe .scene,#home.ripe #btn,#home.working .cycle i::after{animation:none}}
/* ===== التصميم الثاني: بوستر سينمائي، وضوّين الرسم (أزرق وأحمر) هما الهوية ===== */
body{--ivory:#f1ece4;--red:#c21f2e;--blue:#8fb0d8;--panel:#0a0b0f;--rim:linear-gradient(90deg,var(--blue),#8fb0d800 38%,#c21f2e00 62%,var(--red));background:#000;color:var(--ivory);padding:0 12px}
body::before{display:none}
small{color:#7c828f}
.gold{color:var(--ivory)}
.card{background:var(--rim) top/100% 1px no-repeat,var(--panel);border:0;border-radius:14px;box-shadow:none}
/* الراس */
.profile{background:none;padding:10px 0 4px;margin:0 0 6px;border-radius:0}
.who{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto auto;align-items:center;column-gap:8px}
.avatar,.avatar span,.avatar img{border-radius:50%}
.avatar{width:38px;height:38px;padding:1.5px;background:linear-gradient(90deg,var(--blue),var(--red));box-shadow:none}
.avatar span{line-height:35px;font-size:15px}
.avatar img{inset:1.5px;width:35px;height:35px}
#name{font-size:14px}
.badge{padding:0;border:0;background:none;color:#8b919d;letter-spacing:0;font-size:11px}
.score #points{font-size:22px}
.tool{background:#ffffff0a;border:0;border-radius:50%;color:var(--ivory)}
.profile>.bar{height:2px;margin:10px 0 3px}
.bar{background:#ffffff14}
.bar i{background:linear-gradient(90deg,var(--blue),var(--red))}
/* في الرئيسية النقاط هي العنوان الكبير */
body[data-page=home] .score{grid-column:1/-1;grid-row:2;text-align:center;margin-top:6px}
body[data-page=home] .score #points{font-size:min(54px,8.4vh);line-height:1.05;font-weight:700;letter-spacing:1px}
body[data-page=home] .score small{letter-spacing:5px;text-indent:5px}
body[data-page=home] .who .tool#mute{grid-column:4}
body[data-page=home] .profile>.bar{width:46%;margin:6px auto 2px}
body[data-page=home] .meta{justify-content:center;gap:14px}
/* الرئيسية */
#home.on{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto auto auto;grid-template-areas:"art art" "chips chips" "cycle cycle" "wallet btn";column-gap:8px;margin:0 -12px;padding:0 12px 10px}
#home .scene{grid-area:art;width:calc(100% + 32px);max-width:none;height:100%;min-height:0;margin:0 -16px;border-radius:0;filter:none;
  -webkit-mask:linear-gradient(transparent,#000 4%,#000 88%,transparent);mask:linear-gradient(transparent,#000 4%,#000 88%,transparent)}
.chips{grid-area:chips;margin:-14px 0 6px;position:relative}
#status{font-size:13px;color:var(--ivory)}
.chip{background:none;border:0;padding:0;color:#8b919d;font-size:12px}
.cycle{grid-area:cycle;height:3px;margin:0 0 10px}
#wallet{grid-area:wallet;width:56px;min-height:56px;height:100%;margin:0;padding:0;border-radius:16px;background:var(--panel);border:1px solid #8fb0d855;color:var(--blue)}
#wallet span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#wallet svg{width:24px;height:24px}
#wallet.linked{border-color:#4fbf85;color:#7fd8a8}
#btn{grid-area:btn;min-height:56px;margin:0}
/* الأزرار */
#btn,#share,.cta{border-radius:16px;background:var(--ivory);border:0;box-shadow:none;color:#0a0a0c;font-weight:700}
.cta{border-radius:12px}
#btn:disabled,.cta:disabled{background:var(--panel);border:1px solid #ffffff14;color:#8b919d;box-shadow:none}
#btn:disabled{color:var(--ivory);font-size:20px}
#btn:not(:disabled)::after,#share::after{background:linear-gradient(100deg,transparent,#ffffffcc,transparent)}
#home.ripe #btn{background:linear-gradient(180deg,#f7dc93,#d9a93f);animation:beat 1.2s ease-in-out infinite}
@keyframes beat{50%{transform:scale(1.025);box-shadow:0 0 26px #d9b45a88}}
#home.ripe .scene{animation:none}
.row button{background:var(--ivory);border:0;color:#0a0a0c;font-weight:700;border-radius:20px}
.row button:disabled{background:#ffffff0d;color:#8b919d;opacity:1}
.row button.join{background:none;border:1px solid #8fb0d866;color:var(--blue)}
/* العناوين والبطاقات */
h3{text-align:left;font-size:21px;font-weight:700;letter-spacing:0;text-transform:none;color:var(--ivory);margin:14px 0 8px}
html[lang=ar] h3{text-align:left}
.day{background:#ffffff08;border-color:transparent}
.day.done{background:#10241a;border-color:transparent}
.day.next{background:#1c080b;border-color:var(--red);box-shadow:none}
.day b{color:var(--ivory)}
.line{background:none;border:0;border-bottom:1px solid #ffffff12;border-radius:0;margin:0;padding:9px 4px}
.line small{background:#ffffff0d}
.season{background:var(--rim) top/100% 1px no-repeat,var(--panel)}
.step,.first .step{border-width:2px 0 0;border-radius:10px 10px 0 0;background:linear-gradient(180deg,#ffffff12,#ffffff00)}
.me{background:var(--ivory);color:#0a0a0c}
.me .gold{color:#0a0a0c}
/* القائمة السفلية */
nav{margin:0 -12px;padding:0 8px env(safe-area-inset-bottom);gap:0;border:0;border-radius:0;box-shadow:none;background:var(--rim) top/100% 1px no-repeat,#050507}
nav button,nav button.on{position:relative;border:0;border-radius:0;background:none;box-shadow:none;padding:9px 0 8px}
nav button.on{color:var(--ivory)}
nav button.on svg{color:var(--ivory)}
nav button.on::before{content:"";position:absolute;top:0;left:50%;width:26px;height:3px;margin-left:-13px;border-radius:0 0 3px 3px;background:var(--red)}
@media (max-height:600px){
  body[data-page=home] .score #points{font-size:30px}
  body[data-page=home] .score small,body[data-page=home] .profile>.bar{display:none}
  #wallet,#btn{min-height:46px}
  #wallet{width:46px}
}
@media (prefers-reduced-motion:reduce){#home.ripe #btn{animation:none}}
/* التبديل */
#profile .head{align-items:center;margin-bottom:12px}
.soon{flex:none;padding:3px 10px;border-radius:20px;font-size:11px;color:#e8c878;border:1px solid #d9b45a66}
.box{text-align:left;padding:12px 16px 14px;border-radius:16px;background:var(--rim) top/100% 1px no-repeat,var(--panel)}
.amount{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:6px}
.amount bdi{min-width:0;overflow:hidden;text-overflow:ellipsis;font-size:30px;font-weight:700;color:var(--ivory)}
.token{flex:none;display:flex;align-items:center;gap:8px;padding:5px 12px 5px 5px;border-radius:30px;background:#ffffff0d;font-weight:600}
.token i{display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;font-style:normal;font-size:11px;font-weight:700}
.token .wb{background:linear-gradient(135deg,#f7dc93,#b8862c);color:#1a1205}
.token .gram{padding:0;background:transparent;color:inherit;border-radius:0}.token .gram svg{display:block;width:28px;height:28px}
.arrow{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:38px;height:38px;margin:-12px auto;border-radius:50%;background:#000;border:1px solid #ffffff1f}
.arrow svg{width:18px;height:18px;fill:none;stroke:var(--ivory);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#profile .cta{width:100%;margin-top:14px;min-height:52px;text-transform:uppercase;letter-spacing:2px}
.note{margin:12px 4px;font-size:11px;color:#7c828f}
/* شريط الحفر: 8 خانات، خانة لكل ساعة */
.chips{justify-content:flex-start}
.chips .chip{margin-left:auto;padding:2px 10px;border-radius:20px;border:1px solid #ffffff1a}
#digPct{flex:none;font-size:15px;font-variant-numeric:tabular-nums;color:var(--ivory)}
.cycle{position:relative;height:14px;margin:0 0 12px;padding:2px;border-radius:8px;background:#0d0f14;box-shadow:inset 0 0 0 1px #ffffff1a}
.cycle i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#4a6f9e,#8fb0d8 30%,#c21f2e);box-shadow:0 0 12px #c21f2e66}
.cycle::after{content:"";position:absolute;inset:2px;pointer-events:none;background:repeating-linear-gradient(90deg,transparent 0 calc(12.5% - 2px),#000 calc(12.5% - 2px) 12.5%);-webkit-mask:linear-gradient(90deg,#000 99%,transparent 99%);mask:linear-gradient(90deg,#000 99%,transparent 99%)}
#home.working .cycle i::before{content:"";position:absolute;z-index:1;top:0;bottom:0;right:0;width:4px;border-radius:4px;background:#fff;box-shadow:0 0 10px 3px #ffffffaa;animation:blink 1s ease-in-out infinite}
@keyframes blink{50%{opacity:.35}}
#home.ripe .cycle i{background:linear-gradient(90deg,#b8862c,#f7dc93);box-shadow:0 0 14px #d9b45a99}
#home.ripe #digPct{color:#f7dc93}
@media (max-height:600px){.cycle{height:10px;margin-bottom:8px}}
@media (prefers-reduced-motion:reduce){#home.working .cycle i::before{animation:none}}
/* الأصحاب */
.hero{text-align:center;padding:14px;background:var(--rim) top/100% 1px no-repeat,radial-gradient(circle at 50% 0,#d9b45a1f,transparent 70%),var(--panel)}
.hero span,.hero small{display:block}
.bonus{font-size:40px;line-height:1.1;font-weight:700;color:#f7dc93;margin-bottom:4px}
.steps{list-style:none;margin:10px 0;padding:0;text-align:left}
.steps li{position:relative;display:flex;align-items:center;gap:12px;padding:7px 4px;font-size:13px}
.steps i{position:relative;z-index:1;flex:none;display:flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;font-style:normal;font-weight:700;font-size:12px;background:#000;border:1px solid #8fb0d866;color:var(--blue)}
.steps li:last-child i{border-color:#d9b45a88;color:#f7dc93}
.steps li:not(:last-child)::after{content:"";position:absolute;left:16.5px;top:33px;bottom:-7px;width:1px;background:#ffffff1f}
.linkRow{display:flex;gap:8px;margin:10px 0}
.linkRow #link{flex:1;min-width:0;margin:0;display:flex;align-items:center;padding:0 12px;white-space:nowrap;overflow:hidden;border-radius:14px;background:var(--panel);border:1px dashed #ffffff2e;color:#aab1bf;font-size:12px;-webkit-mask:linear-gradient(90deg,#000 85%,transparent);mask:linear-gradient(90deg,#000 85%,transparent)}
#copy{flex:none;width:auto;min-height:46px;display:flex;align-items:center;gap:6px;padding:0 14px;border-radius:14px;background:var(--panel);border:1px solid #8fb0d866;box-shadow:none;color:var(--blue);font-size:12px;font-weight:600}
#copy svg,.taskIcon svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
/* المهام */
#taskList .row{padding:10px;gap:10px}
.taskIcon{flex:none;display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:12px;background:#8fb0d814;color:var(--blue)}
#taskList .grow{white-space:normal;font-size:13px;line-height:1.35}
#taskList .grow small{display:block;color:#d9b45a}
.mini{height:3px;margin-top:5px;border-radius:3px;background:#ffffff14;overflow:hidden}
.mini i{display:block;height:100%;background:linear-gradient(90deg,var(--blue),var(--red))}
#taskList .row button{min-width:62px;padding:8px 12px}
/* المحفظة في التبديل */
.purse{text-align:left;padding:12px 14px;margin:0 0 16px}
.purse .head{margin-bottom:6px}
.purse .cta{width:100%}
.gramLine{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:4px 0}
.gramLine bdi{min-width:0;overflow:hidden;text-overflow:ellipsis;font-size:32px;font-weight:700;font-variant-numeric:tabular-nums}
#balanceError{display:block;color:#d9646d}
#balanceError[hidden]{display:none}
.purseActions{display:flex;gap:8px;margin-top:8px}
.purseActions button{flex:1;min-height:38px;padding:8px;font-size:12px;border-radius:12px;background:#ffffff0d;border:0;box-shadow:none;color:var(--ivory)}
#profile h3{margin-top:4px}
/* سعر GRAM */
.price{display:flex;align-items:center;gap:12px;text-align:left;padding:12px 14px;margin:0 0 10px}
.price .grow{flex:1;min-width:0}
.price .grow small,.cost small{display:block;font-size:11px}
.coinG{flex:none;display:flex;align-items:center;justify-content:center;width:42px;height:42px;background:transparent;box-shadow:none}.coinG svg{display:block;width:100%;height:100%}
.cost{text-align:right}
.cost>bdi{font-size:20px;font-weight:700;font-variant-numeric:tabular-nums}
.up{color:#7fd8a8}
.down{color:#d9646d}
#gramUsd{display:block;text-align:left;color:#9aa2b1;font-size:14px}
/* الزر العائم والنافذة */
#fab{position:fixed;z-index:6;right:max(12px,calc(50% - 228px));bottom:calc(76px + env(safe-area-inset-bottom));width:54px;min-width:0;height:54px;min-height:0;padding:0;border-radius:50%;display:none;align-items:center;justify-content:center;background:linear-gradient(145deg,#f7dc93,#c99a35);border:0;color:#1a1205;box-shadow:0 8px 22px #000,0 0 18px #d9b45a66}
body[data-page=home] #fab,body[data-page=tasks] #fab{display:flex}
body[data-page=home] #fab{bottom:calc(190px + env(safe-area-inset-bottom))}
@media (max-height:600px){body[data-page=home] #fab{bottom:calc(160px + env(safe-area-inset-bottom));width:46px;height:46px}}
#fab svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#dot{position:absolute;top:2px;right:2px;width:13px;height:13px;border-radius:50%;background:var(--red);border:2px solid #000}
#dot[hidden]{display:none}
#sheet{position:fixed;z-index:7;inset:0;display:flex;align-items:flex-end;justify-content:center;background:#000c}
#sheet[hidden]{display:none}
.panel{width:100%;max-width:480px;max-height:88%;overflow-y:auto;padding:0 12px calc(14px + env(safe-area-inset-bottom));border-radius:22px 22px 0 0;background:var(--rim) top/100% 1px no-repeat,#050507;animation:slide .28s ease-out}
@keyframes slide{from{transform:translateY(40px);opacity:0}}
.sheetHead{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:10px 0 6px;background:#050507}
.sheetHead h3{margin:0}
#closeSheet{width:36px;min-width:0;height:36px;min-height:0;padding:0;border-radius:50%;background:#ffffff0d;border:0;box-shadow:none;color:var(--ivory)}
#toast{z-index:12;pointer-events:none}
/* الإعلانات */
.ads{display:flex;align-items:center;gap:10px;padding:12px 10px;text-align:left}
.ads .grow{flex:1;min-width:0;font-size:13px}
.ads small{display:block;color:#d9b45a}
#adBtn{flex:none;width:auto;min-width:70px;min-height:38px;padding:8px 12px;border-radius:20px;font-size:12px;font-weight:700;background:var(--ivory);border:0;box-shadow:none;color:#0a0a0c}
#adBtn:disabled{background:#ffffff0d;color:#8b919d}
#tasks{padding-bottom:70px}
@media (prefers-reduced-motion:reduce){.panel{animation:none}}

/* Compact responsive mobile typography */
body{font-size:13px;line-height:1.45}
button:where(.profile *, .page *, nav *, #sheet *, #langMenu *, #splash *, #fab){font-size:13px;letter-spacing:0}
h3{font-size:17px;margin:12px 0 7px}
.card{padding:10px;margin:6px 0;border-radius:12px}
.profile{padding:8px 0 4px;margin:0 0 4px}
.who{column-gap:6px}
#name{font-size:13px}
.score #points{font-size:20px}
body[data-page=home] .score #points{font-size:clamp(30px,6vh,42px);letter-spacing:0}
body[data-page=home] .score small{letter-spacing:2px;text-indent:0}
#home.on{padding-bottom:8px;column-gap:6px}
#status{font-size:12px;min-width:0;overflow-wrap:anywhere}
.chips{margin:-6px 0 5px;gap:6px}
.chips .chip{font-size:11px;padding:2px 7px}
#digPct{font-size:13px}
.cycle{height:11px;margin-bottom:8px}
#wallet{width:48px;min-height:48px;border-radius:12px}
#btn,#share{min-height:48px;padding:10px;font-size:13px;letter-spacing:1px;border-radius:12px}
#btn:disabled{font-size:17px}
#home.working #btn{letter-spacing:2px}
nav button,nav button.on{padding:7px 0 6px;font-size:10px;min-height:44px}
nav svg{width:20px;height:20px}
.head b{font-size:14px}
.cta,#profile .cta{min-height:44px;font-size:12px;letter-spacing:.5px}
.big{font-size:22px}.bonus{font-size:32px}
#timer{font-size:20px;letter-spacing:1px}
.amount bdi,.gramLine bdi{font-size:25px}
.cost>bdi{font-size:17px}
#taskList .row{padding:8px;gap:8px}
#taskList .grow,.ads .grow,.steps li{font-size:12px}
#taskList .row button,#adBtn,#copy{min-height:44px}
#splash h1{font-size:27px;letter-spacing:5px}
#fab{width:46px;height:46px}
body[data-page=home] #fab{bottom:calc(160px + env(safe-area-inset-bottom))}
@media(max-width:360px){
 .who{column-gap:4px}
 .avatar{width:34px;height:34px}
 .avatar img{width:31px;height:31px}
 .avatar span{line-height:31px}
 .tool{width:32px;min-width:32px;height:32px}
 .chips .chip{padding:2px 5px}
}
@media(max-height:600px){
 body[data-page=home] .score #points{font-size:28px}
 #wallet,#btn{min-height:44px}
 #wallet{width:44px}
 body[data-page=home] #fab{bottom:calc(140px + env(safe-area-inset-bottom))}
}
/* WB balance polish */
.score{position:relative;min-width:0}
.score #points{color:#f4d58a;font-weight:750;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;text-shadow:0 2px 16px #d9b45a35}
body[data-page=home] .score #points{font-size:clamp(32px,6.5vh,46px);line-height:1.08}
.score .wb-unit{font-size:.45em;color:#c9a65c;vertical-align:middle;margin-inline-start:5px;letter-spacing:1px}
.score small{color:#b6a784}
.profile>.bar{height:6px;background:#ffffff12;box-shadow:inset 0 1px 3px #0008;overflow:hidden;border-radius:8px}
body[data-page=home] .profile>.bar{width:76%;margin:7px auto 3px}
.profile #fill{background:linear-gradient(90deg,#80602b,#d9b45a,#fff0bc);box-shadow:0 0 8px #d9b45a66;transition:width .85s cubic-bezier(.2,.8,.2,1)}
.profile .badge{color:#f4d58a;border-color:#d9b45a55}
.gain{font-variant-numeric:tabular-nums;letter-spacing:1px}
@media(max-height:600px){body[data-page=home] .score #points{font-size:28px}body[data-page=home] .profile>.bar{display:block;height:4px;margin:4px auto 2px}}
@media(prefers-reduced-motion:reduce){.profile #fill{transition:none}}
/* Tasks, podium and wheel */
.ads.adsDone{border-color:#427c5c;background:#102019}.ads.adsDone #adBtn{color:#83d5a5}
.taskSection{margin:14px 0 6px;font-size:12px;color:#d9b45a;letter-spacing:.5px;display:flex;align-items:center;gap:8px}
.taskSection::after{content:"";height:1px;background:#d9b45a33;flex:1}
#taskList .row.taskReady{border:1px solid #d9b45a88;background:linear-gradient(110deg,#292012,#111216)}
#taskList .taskReady .actions button:last-child{background:linear-gradient(135deg,#f7dc93,#b88a39);color:#171008}
#taskList .row.taskDone{border:1px solid #427c5c66;background:#102019}
#taskList .taskDone .taskIcon,#taskList .taskDone .actions button{color:#83d5a5}
.taskState{font-size:10px;margin-top:4px;color:#aab1bf}
.taskReady .taskState{color:#f4d58a}.taskDone .taskState{color:#83d5a5}
#podium{padding-top:14px;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
#podium .spot{grid-row:1;order:0;align-self:end}
#podium .first{grid-column:2}#podium .second{grid-column:1}#podium .third{grid-column:3}
#podium .face::before{display:none}
.rankCrown{position:absolute;left:50%;top:-25px;transform:translateX(-50%);width:34px;height:24px;color:var(--c);filter:drop-shadow(0 2px 5px currentColor)}
.rankCrown svg{width:100%;height:100%;fill:currentColor}
#podium .step{border:1px solid var(--c);border-top:3px solid var(--c);border-radius:12px 12px 5px 5px;background:linear-gradient(160deg,#ffffff16,#090a0d);box-shadow:0 6px 12px #0006}
#podium .first .step{height:96px;background:linear-gradient(160deg,#473719,#100d08)}
#podium .second .step{height:74px}#podium .third .step{height:60px}
.wheelBox{margin:16px auto 12px;border-radius:50%;box-shadow:0 0 0 3px #725324,0 0 0 6px #d9b45a55,0 12px 30px #0009}
#wheel{border:5px solid #d9b45a;background:conic-gradient(#725324 0deg,#292014 44deg,#e6c777 45deg,#151820 46deg,#303541 89deg,#e6c777 90deg,#725324 91deg,#292014 134deg,#e6c777 135deg,#151820 136deg,#303541 179deg,#e6c777 180deg,#725324 181deg,#292014 224deg,#e6c777 225deg,#151820 226deg,#303541 269deg,#e6c777 270deg,#725324 271deg,#292014 314deg,#e6c777 315deg,#151820 316deg,#303541 359deg,#e6c777 360deg);transition:transform 4s cubic-bezier(.15,.65,.12,1)}
#wheel span{color:#fff0c5;text-shadow:0 2px 3px #000;font-variant-numeric:tabular-nums}
.wheelBox .hub{background:radial-gradient(circle at 35% 25%,#ffe5a0,#a67b30);color:#201607;border:3px solid #f3d38a;box-shadow:0 3px 10px #0009}
.wheelBox .pointer{border-top-color:#ffe2a0;filter:drop-shadow(0 2px 3px #000)}
.wheelBox.wheelWon{animation:wheelGlow .8s ease-out 2}
@keyframes wheelGlow{50%{box-shadow:0 0 0 5px #f7dc93,0 0 35px #d9b45a99}}
.wheelWinLabel{text-align:center;color:#f7dc93;font-weight:700;min-height:20px;margin:5px 0;font-size:16px}
@media(prefers-reduced-motion:reduce){#wheel{transition:none}.wheelBox.wheelWon{animation:none}}
/* Game hub and profile */
nav button[data-page=game],nav button[data-page=game].on{flex:1.25;align-self:center;min-height:50px;margin:3px 3px;padding:5px 2px;border-radius:13px;background:linear-gradient(145deg,#ffe5a0,#c69a48);color:#171109;box-shadow:0 2px 12px #d9b45a33;font-weight:800}
nav button[data-page=game] svg,nav button[data-page=game].on svg{color:#171109;width:24px;height:24px}
nav button[data-page=game].on::before{display:none}
nav button[data-page=game].on{outline:1px solid #fff0bc}
nav button[data-page=game] span{display:block;font-size:9px;white-space:nowrap}
.profileEntry{cursor:pointer}
.profileEntry:focus-visible{outline:2px solid #d9b45a}
.profileEntry::after{content:"";position:absolute;bottom:0;right:0;width:9px;height:9px;background:#d9b45a;border:2px solid #08090c;border-radius:50%}
.gameHero{padding:22px 12px;text-align:center;background:radial-gradient(ellipse at top,#48371c,#111216 72%);border:1px solid #d9b45a55}
.gameHero svg{width:54px;height:54px;fill:none;stroke:#e8ce91;stroke-width:1.5}
.gameHero h3{font-size:23px;color:#f4d58a;letter-spacing:2px}
.gameHero p{color:#b6b1a7}
.gamePlaceholder{display:flex;align-items:center;gap:12px;padding:16px;border:1px dashed #d9b45a44}
.gamePlaceholder svg{width:28px;height:28px;fill:none;stroke:#d9b45a;stroke-width:1.6;flex:none}
.gamePlaceholder .grow{min-width:0}
.profileIntro{display:flex;align-items:center;justify-content:space-between;gap:8px}
.profileIntro h3{margin:0}
.profileIntro button{width:auto;min-height:44px;padding:8px 12px}
.withdrawCard{margin-top:16px;border:1px solid #d9b45a44}
.withdrawCard p{color:#aab1bf}
/* Premium hub */
.gameBanner{text-align:center;border:1px solid #8c703e;border-radius:22px;padding:15px 12px 18px;background:radial-gradient(ellipse at top,#49371b,#17191e 57%,#0c0d11);box-shadow:0 8px 24px #0008}
.gameBanner>small{font-size:10px;letter-spacing:2px;color:#c6a96b}.gameBanner svg{display:block;width:155px;height:100px;margin:5px auto}.gameBanner h2{margin:0;color:#f4d58a;font-size:28px;letter-spacing:3px}.gameBanner p{margin:7px 0 12px;color:#b9b6ae;font-size:13px}.gameStatus{display:inline-block;border:1px solid #b58e464d;border-radius:20px;padding:6px 10px;color:#e4c77f;font-size:10px}
.hubHeading{display:flex;justify-content:space-between;align-items:center;margin:18px 2px 9px;font-size:13px}.hubHeading small{color:#a69b85;font-size:10px}.gameTiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.gameTile{min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center;gap:7px;border:1px solid #ffffff19;border-radius:14px;padding:12px 3px;background:linear-gradient(155deg,#30251a,#101116);color:#e7d7b4}.gameTile svg{width:40px;height:40px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.gameTile b{font-size:11px;overflow-wrap:anywhere}.gameTile small{font-size:9px;color:#a9a5a0}.gameTile:nth-child(2){background:linear-gradient(155deg,#18312c,#101116);color:#a8d6c4}.gameTile:nth-child(3){background:linear-gradient(155deg,#242b40,#101116);color:#b8c7e9}.hubFoot{text-align:center;font-size:11px;color:#9297a1;margin:12px 0}
.profileTop{display:flex;align-items:center;justify-content:space-between;margin:0 0 10px}.profileTop h3{margin:0}.profileTop button{width:auto;min-height:34px;padding:5px 12px;background:#ffffff0c;border:1px solid #ffffff19;box-shadow:none;color:#d9b45a}
.profileHero{border:1px solid #8c703e;border-radius:20px;padding:15px;background:radial-gradient(ellipse at top right,#42351e,#15171d 65%);box-shadow:0 8px 24px #0005}.profileIdentity{display:flex;align-items:center;gap:11px}.profilePortrait{position:relative;width:54px;height:54px;flex:none;border:2px solid #d9b45a;border-radius:50%;background:#111216;display:grid;place-items:center;font-size:24px;overflow:hidden}.profilePortrait img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.profileIdentityText{min-width:0;display:flex;flex-direction:column;gap:4px}.profileIdentityText b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:16px}.profileIdentityText small{color:#e8ce91}.profileBalance{display:flex;flex-direction:column;margin:15px 0 10px;gap:3px}.profileBalance small{color:#b6b1a7}.profileBalance strong{font-size:32px;color:#f4d58a;line-height:1.1}.profileBalance strong span{font-size:13px}.profileTrack{height:5px;border-radius:5px;background:#ffffff16;overflow:hidden;margin-bottom:6px}.profileTrack i{display:block;height:100%;background:linear-gradient(90deg,#a77b32,#ffe7a4);transition:width .4s}#profileProgressText{font-size:10px;color:#b6b1a7}
.profileTabs{display:flex;gap:5px;background:#111216;border:1px solid #ffffff12;border-radius:13px;padding:4px;margin:12px 0}.profileTabs button{flex:1;min-width:0;min-height:40px;padding:5px 2px;font-size:11px;background:none;color:#aab1bf;border:0;box-shadow:none;border-radius:9px;overflow-wrap:anywhere}.profileTabs button.selected{background:linear-gradient(135deg,#f7dc93,#c29a4b);color:#181109;font-weight:700}#profile [hidden]{display:none!important}#profile .withdrawCard{margin-top:0;padding:16px}#profile .price,#profile .purse{border:1px solid #ffffff15}
#headerGram{display:none}
body[data-page=home] #headerGram{display:flex;grid-column:3;grid-row:1;align-items:center;justify-content:center;gap:3px;min-width:0;max-width:112px;height:32px;padding:0 6px;border:1px solid #8c7546;border-radius:8px;background:#141414;color:#fff;font-size:10px;white-space:nowrap}
#headerGramValue{overflow:hidden;text-overflow:ellipsis;min-width:0;font-weight:700}
#headerGram svg{width:12px;height:12px;flex:none}
body[data-page=home] #lang{grid-column:5;grid-row:1}
 .hubNew{position:relative;overflow:hidden;padding:22px 18px;border:1px solid #5c492b;border-radius:20px;background:radial-gradient(ellipse at 90% 0%,#45351f,transparent 65%),#14151a;text-align:left}.hubNew small{color:#c7a46a;font-size:10px;letter-spacing:2px}.hubNew h2{font-size:30px;letter-spacing:2px;margin:8px 0;color:#f5d99a}.hubNew p{color:#a9a8aa;margin:0 0 14px}.hubLive{font-size:10px;letter-spacing:1px;color:#b9d5bd}.hubLive i{display:inline-block;width:7px;height:7px;background:#6dc38a;border-radius:50%;margin-right:5px}.goldFeature{width:100%;display:block;text-align:left;overflow:hidden;padding:0;border:1px solid #9a733c;border-radius:20px;background:#151419;color:#f4e7cf;margin:8px 0 18px}.goldArt{height:124px;display:flex;justify-content:center;align-items:center;background:radial-gradient(ellipse,#6b4925 0%,#292018 45%,#141318 80%)}.goldArt svg{height:118px;width:180px}.goldCopy{padding:15px}.goldCopy>small{color:#d3a95e;font-size:10px;letter-spacing:1.5px}.goldCopy>strong{display:block;font-size:25px;letter-spacing:1px;margin:5px 0}.goldCopy>span{display:block;color:#aaa;font-size:12px}.goldMeta{display:flex;gap:8px;margin:12px 0}.goldMeta span{font-size:10px;color:#d9c49c;border:1px solid #4b4031;border-radius:6px;padding:5px 8px}.goldPlay{display:flex;justify-content:space-between;align-items:center;background:linear-gradient(110deg,#e7bf6e,#f9e4b2);color:#21180c;border-radius:10px;padding:12px 14px;font-size:13px}.goldPlay span{font-size:22px;line-height:14px} .hubPremium{padding:19px 17px;background:radial-gradient(ellipse at 100% 0%,#59401e,transparent 65%),linear-gradient(140deg,#1c1b20,#101115);border-radius:18px}.hubTopline{display:flex;align-items:center;justify-content:space-between}.hubPremium h2{font-size:34px;font-weight:900;letter-spacing:1px;margin:12px 0 3px}.hubPremium h2 span{color:#bd873b}.hubPremium p{font-size:12px;margin-bottom:15px}.hubStats{display:flex;gap:18px;border-top:1px solid #ffffff15;padding-top:12px}.hubStats span{font-size:9px;letter-spacing:1px;color:#a6a3a1}.hubStats b{font-size:17px;color:#f4d99e;margin-right:4px}.goldPremium{border-radius:18px;box-shadow:0 8px 24px #0005}.goldPremium .goldArt{height:155px;position:relative;overflow:hidden}.goldPremium .goldArt svg{width:100%;height:100%;object-fit:cover}.featureTag{position:absolute;left:12px;top:12px;background:#0b0b0dcc;color:#e9c988;font-size:9px;letter-spacing:1px;padding:6px 9px;border:1px solid #73552e;border-radius:6px}.goldPremium .goldCopy{padding:15px}.goldPremium .goldMeta{flex-wrap:wrap;gap:5px}.goldPremium .goldMeta span{font-size:9px;padding:5px 6px}.goldPremium .goldPlay{padding:14px}.goldPremium:active{transform:scale(.985)}#game .gameTile{opacity:.8;border-radius:12px}#game .hubHeading{margin-top:18px}#game .hubHeading small{font-size:9px;letter-spacing:.7px}#game .arcadeHero{text-align:center;padding:20px 0 17px;background:radial-gradient(ellipse at 50% 100%,#53161e66,transparent 70%)}#game .arcadeEmblem{color:#ffc66a;font-size:29px;text-shadow:0 0 16px #f90}#game .arcadeHero h2{font-size:clamp(28px,9vw,44px);font-weight:900;font-style:italic;letter-spacing:1px;margin:3px 0;color:#f3f1ef;text-shadow:0 2px #555,0 0 14px #b7192d}#game .arcadeHero p{font-size:10px;letter-spacing:2px;color:#c9a56a;margin:6px 0}#game .arcadeCards{display:grid;grid-template-columns:1.35fr 1fr;gap:9px;align-items:stretch}#game .arcadeGold{min-width:0;width:100%;margin:0;border:2px solid #e5ae42;border-radius:12px;background:#0b0908;box-shadow:0 0 14px #c88b343d;overflow:hidden;text-align:center}#game .arcadeGold .goldArt{height:auto;aspect-ratio:1;position:relative;overflow:hidden}#game .arcadeGold .goldArt svg,#game .arcadeGold .goldArt img{width:100%;height:100%;object-fit:cover}#game .arcadeGold .goldCopy{padding:9px 5px}#game .arcadeGold .goldCopy strong{font-size:clamp(16px,5vw,25px);color:#ffd77c;font-style:italic}#game .arcadeGold .goldCopy>span{font-size:10px}#game .arcadeGold .goldPlay{display:block;background:linear-gradient(#ffdc83,#bc7919);color:#120d05;border-radius:7px;padding:10px 3px;font-size:11px;margin-top:8px}#game .arcadeLocked{min-width:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:12px;border:1px solid #65535a;border-radius:12px;background:radial-gradient(ellipse at 50% 25%,#45121b,#0a0c11 70%);text-align:center;box-shadow:inset 0 -2px #a32334}#game .arcadeLocked span{font-size:32px}#game .arcadeLocked b{font-size:12px;color:#ddd}#game .arcadeLocked small{font-size:8px;color:#9b9399}#game .arcadeMore{margin:14px 0 10px;padding:12px;border:1px solid #70333a;border-radius:10px;background:linear-gradient(120deg,#231116,#0e1118);display:grid;gap:4px}#game .arcadeMore b{color:#eee;font-size:15px}#game .arcadeMore small{color:#aaa;font-size:10px}/* Compact mobile layouts; preserve overflow as a fallback for accessibility. */ .page.on{padding-bottom:4px;overscroll-behavior:contain}#tasks{padding-bottom:70px}#game .arcadeHero{padding:5px 0 8px}#game .arcadeHero h2{font-size:clamp(24px,8vw,34px)}#game .arcadeEmblem{font-size:20px}#game .arcadeMore{margin:8px 0 6px;padding:8px}#game .gameTile{padding:7px 3px}#game .gameTile svg{width:24px;height:24px}#game .hubFoot{margin:4px 0;font-size:10px}#friends .card,#profile .card,#top .card{padding:10px;margin-block:6px}#friends .steps{margin:8px 0;padding:0}#friends .steps li{padding:4px 0;margin:0}#friends .bonus{font-size:32px}#friends #share{padding:10px}#profile .profileHero{padding:10px}#profile .profileTabs{margin:6px 0}#profile .cta{margin-top:8px;min-height:40px}#top .season{padding:8px}#top .cup{width:24px;height:24px}#top #timer{font-size:23px}#top #podium{margin:6px 0}#friends h3,#profile h3{margin:6px 0} .wbPager{display:flex;align-items:center;justify-content:center;gap:12px;margin:5px 0;font-size:11px}.wbPager button{width:auto!important;padding:5px 12px!important;font-size:12px!important;min-height:30px}.wbPager[hidden]{display:none!important}@media(max-height:650px){#game .arcadeGold .goldArt{aspect-ratio:1.25}#game .arcadeGold .goldCopy{padding:5px}#game .arcadeGold .goldPlay{padding:7px;margin-top:4px}#friends .bonus{font-size:26px}#profile .profileHero{padding:6px}#home #btn{min-height:44px}nav button{padding-block:5px}}#game .arcadeGold .goldArt img{display:block;width:100%;height:100%;object-fit:contain;background:#08090d}#game .arcadeGold .goldArt{aspect-ratio:1}#tasks h3{font-size:clamp(17px,5vw,20px)}#tasks .taskSection{font-size:13px}#tasks .card .grow b,#tasks #taskList .card b{font-size:clamp(12px,3.6vw,14px)}#tasks .card small{font-size:11px}#tasks .card button{font-size:12px} @media(max-width:350px){#tasks .card .grow b,#tasks #taskList .card b{font-size:12px}#tasks .card small{font-size:10px}}
/* WolfBoss: champagne-gold visual system, mobile-first */
body{--ivory:#f4efe5;--blue:#d5b779;--red:#b98b43;--panel:#101116;--rim:linear-gradient(90deg,#b78d45,#e9cf9433 50%,#b78d45);background:radial-gradient(ellipse at 50% 15%,#292218 0%,#0a0b0e 48%,#050609 85%);color:var(--ivory)}
.card{background:linear-gradient(145deg,#19191c,#101116 70%);border:1px solid #d5b77926;border-radius:14px;box-shadow:inset 0 1px 0 #ffffff08}
header.profile{background:transparent;border:0;box-shadow:none}
.gold,body[data-page=home] .score #points{color:#f3d797;text-shadow:0 2px 18px #d4aa4a35;font-variant-numeric:tabular-nums}
.wb-unit{color:#bda36d}
.bar{background:#24211b;border:1px solid #c6a46b22}
.bar i,.cycle i{background:linear-gradient(90deg,#9d7337,#f4d899)}
#home .scene{filter:drop-shadow(0 5px 15px #c69b4026)}
#home .chips{background:#111217ee;border:1px solid #c6a46b33;border-radius:12px;padding:6px 9px}
#home .chips .chip{color:#f0d397;border-color:#c6a46b44}
#timer{color:#f6e4ba;font-variant-numeric:tabular-nums;letter-spacing:2px}
.cta,#home #btn{background:linear-gradient(145deg,#f5dda4,#bc9149);color:#171109;border:1px solid #f1d18b;font-weight:700;box-shadow:0 4px 14px #c69b4022}
.cta:disabled,#home #btn:disabled{background:#17181c;color:#a09a8c;border-color:#c6a46b22;box-shadow:none}
nav{background:#0b0c10;border-top:1px solid #c6a46b44;gap:2px}
nav button.on{color:#f2d38d}
nav button[data-page=game],nav button[data-page=game].on{background:linear-gradient(145deg,#f8dfa5,#b98c42);border:1px solid #efd29a}
#game .arcadeHero{background:radial-gradient(ellipse at top,#49351e,#111217 75%);border:1px solid #c6a46b44;border-radius:18px}
#game .goldFeature{border:1px solid #d7b36b88;border-radius:18px;box-shadow:0 8px 20px #0006}
#game .goldArt img{object-fit:cover}
#top #podium .first .step{background:linear-gradient(155deg,#715324,#1a140c);box-shadow:0 0 18px #d4aa4a26}
#top #podium .second .step{background:linear-gradient(155deg,#414650,#15171c)}
#top #podium .third .step{background:linear-gradient(155deg,#583a29,#1c1410)}
#top .me{border-color:#d5b77966;background:linear-gradient(110deg,#302619,#141419)}
.profileHero{background:radial-gradient(ellipse at top right,#4b3820,#15161b 68%);border-color:#c6a46b88}
.profilePortrait{box-shadow:0 0 0 3px #d5b77926,0 0 16px #d5b77922}
.profileTabs{border-color:#d5b77933}
.taskIcon{background:#d5b77914;color:#e4c58b}
#taskList .row:not(.taskDone):not(.taskReady){border-color:#d5b77922}
#friends .hero{background:radial-gradient(ellipse at top,#49351e,#111217 75%);border:1px solid #c6a46b44}
button:focus-visible{outline:2px solid #f2d38d;outline-offset:2px}
@media(max-width:360px){#home .chips{padding:4px 6px}nav button[data-page=game]{margin-inline:1px}}
@media(prefers-reduced-motion:reduce){button{transition:none!important}}


/* Stage 2: compact dashboard composition */
body[data-page=home] .score{position:relative;isolation:isolate;padding:8px 12px 6px;border:1px solid #c6a46b38;border-radius:16px;background:radial-gradient(ellipse at 50% 0,#35291980,transparent 75%),#111217;box-shadow:inset 0 1px 0 #ffffff0c}
body[data-page=home] .score::before{content:"WB";position:absolute;left:12px;top:50%;transform:translateY(-50%);display:grid;place-items:center;width:29px;height:29px;border:1px solid #c6a46b88;border-radius:50%;font-size:9px;font-weight:700;color:#e9cc8b;background:#251e13}
body[data-page=home] .score .gold{padding-inline:30px}
body[data-page=home] .profile>.bar{height:5px;border-radius:8px}
#home.on{grid-template-rows:minmax(0,1fr) auto auto auto;row-gap:3px}
#home .chips{margin:0;display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;min-height:30px}
#home .chips #status{margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:start}
#home .chips #digPct{font-variant-numeric:tabular-nums;color:#f3d797}
#home .cycle{height:6px;margin:0 0 5px;border-radius:8px;overflow:hidden}
#home #wallet,#home #btn{min-height:48px;border-radius:13px}
#home #wallet{border-color:#c6a46b55;background:#18171a}
nav{border:1px solid #c6a46b30;border-radius:17px 17px 0 0;margin-inline:0;padding-inline:4px}
nav button:not([data-page=game]).on{background:#d5b77912;border-radius:12px;color:#f3d797}
nav button:not([data-page=game]).on svg{color:#f3d797}
nav button.on::before{background:#e5c582}
nav button svg{transition:transform .15s ease}
nav button:active svg{transform:scale(.88)}
#game .arcadeHero{padding:12px 10px}
#game .arcadeHero h2{margin:4px 0;font-size:clamp(20px,5vw,26px);letter-spacing:2px}
#game .arcadeHero p{margin:4px 0;font-size:10px;letter-spacing:1.5px}
#game .goldFeature{transition:transform .16s ease}
#game .goldFeature:active{transform:scale(.985)}
#top .spot .who-name{font-weight:600}
#top .me{border-radius:12px}
#profile .profileHero{padding:12px}
#profile .profileBalance{font-variant-numeric:tabular-nums}
#profile .profileTabs button.selected{box-shadow:0 2px 8px #d5b77926}
#friends .bonus{color:#f3d797;text-shadow:0 0 18px #d5b77933}
#taskList .row{border-radius:12px}
@media(max-height:650px){body[data-page=home] .score{padding-block:4px}#home #wallet,#home #btn{min-height:44px}#home .chips{min-height:26px}nav button[data-page=game]{min-height:44px}}
@media(prefers-reduced-motion:reduce){nav button svg,#game .goldFeature{transition:none}}


/* Stage 3: detailed secondary screens and cinematic cards */
#top .season{border:1px solid #b990504d;background:radial-gradient(ellipse at top,#3b2d19,#101116 75%);border-radius:16px;padding:10px}
#podium .face{isolation:isolate}
#podium .face::after{content:"";position:absolute;inset:-4px;border:1px solid var(--c);border-radius:50%;opacity:.55;pointer-events:none}
#podium .first .face{filter:drop-shadow(0 0 9px #d5b77955)}
#podium .step b{font-size:clamp(13px,4vw,18px);font-variant-numeric:tabular-nums}
#top .me{box-shadow:inset 3px 0 #d5b779}
#friends .duo .card{padding:12px 8px;background:linear-gradient(145deg,#272117,#111217);border-color:#d5b77935}
#friends .duo .big{font-variant-numeric:tabular-nums;font-weight:700}
#friends .linkRow #link{border-color:#d5b77955;background:#111217}
#friends #copy{border-color:#d5b77955;color:#f3d797}
#taskList .row{background:linear-gradient(110deg,#191a1e,#101116);border:1px solid #ffffff0c}
#taskList .row.taskReady{background:linear-gradient(110deg,#302519,#151419);border-color:#d5b77977}
#taskList .row.taskDone{background:linear-gradient(110deg,#15251d,#101915);border-color:#427c5c66}
#taskList .taskIcon{border:1px solid #d5b77926;border-radius:10px}
#taskList .actions{flex-shrink:0}
#taskList .actions button{min-height:34px;border-radius:9px}
#profile .profileBalance{padding:10px;border:1px solid #d5b77930;border-radius:12px;background:#090a0e66}
#profile .profileBalance strong{color:#f3d797}
#profile .purse,#profile .price{background:linear-gradient(135deg,#1b1c20,#101116);border-color:#d5b77926}
#profileSwapPanel .box{border:1px solid #d5b77933;border-radius:12px;background:#111217}
#game .goldArt{position:relative;isolation:isolate}
#game .goldArt::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#10111699,transparent 45%);pointer-events:none}
#game .goldFeature{background:linear-gradient(145deg,#292115,#101116)}
#game .arcadeHero h2{color:#f3d797;text-shadow:0 2px 15px #d5b77933}
#home.ripe #btn{box-shadow:0 0 18px #d5b77955}
@media(max-width:360px){#taskList .row{gap:6px}#taskList .taskIcon{width:32px;height:32px}#podium{gap:4px}}


/* Stage 4: lightweight interactive mining indicator */
#home .chips{grid-template-columns:auto minmax(0,1fr) auto auto}
.miningDial{--progress:0%;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#f1d18b var(--progress),#302b22 0);flex:none}
.miningDial i{width:20px;height:20px;border-radius:50%;background:#121318;position:relative}
.miningDial i::after{content:"";position:absolute;inset:7px;border-radius:50%;background:#a39a85}
#home.working .miningDial i::after{background:#e9c77d;animation:wbSignal 2s ease-in-out infinite}
#home.ripe .miningDial i::after{background:#e9c77d;box-shadow:0 0 6px #e9c77d}
@keyframes wbSignal{50%{opacity:.45;transform:scale(.75)}}
#home.working #btn{font-variant-numeric:tabular-nums;letter-spacing:2px}
#home.ripe #btn{animation:wbReady 2.4s ease-in-out infinite}
@keyframes wbReady{50%{box-shadow:0 0 20px #d5b77966}}
nav button:focus-visible{outline-offset:-2px}
@media(max-width:360px){.miningDial{width:22px;height:22px}.miningDial i{width:16px;height:16px}.miningDial i::after{inset:5px}}
@media(prefers-reduced-motion:reduce){#home.working .miningDial i::after,#home.ripe #btn{animation:none}}

/* Home refinements based on the actual Telegram screenshot */
body[data-page=home] .score::before{display:none}
body[data-page=home] .score .gold{padding-inline:0}
body[data-page=home] .score{padding:5px 10px}
body[data-page=home] .score #points{font-size:clamp(28px,5.8vh,40px)}
#home .scene{background:radial-gradient(ellipse at center,#3b2c17,#08090c 75%)}
#home .scene rect[fill="url(#cold)"],#home .scene rect[fill="url(#hot)"]{opacity:.22}
#home .scene{filter:drop-shadow(0 3px 12px #c69b4026)}
#home .cycle{height:9px;padding:1px;background:#28231b;border:1px solid #b9944c55}
#home .cycle::after{display:none}
#home .cycle i{background:linear-gradient(90deg,#b78a3c,#ffe2a0);box-shadow:0 0 7px #d5b77966}
#home.working #btn:disabled{color:#f4d899;background:#19181a;border-color:#b9944c66;text-shadow:0 0 8px #d5b77933}
#home .miningDial{display:grid;visibility:visible;flex-shrink:0}
nav button svg,nav button[data-page=game] svg,nav button[data-page=game].on svg{width:22px;height:22px}
nav button:not([data-page=game]) span{font-size:10px}


/* Layout refresh: preserve existing wolf and compact mobile geometry */
#home.on{position:relative;isolation:isolate}
#home.on::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(ellipse at 50% 40%,#d5b77916,transparent 65%)}
#home.working::before{animation:ambientWB 5s ease-in-out infinite}
@keyframes ambientWB{50%{opacity:.35}}
#taskList .row .grow{min-width:0}
#taskList .mini{height:5px;border-radius:6px;background:#343027;overflow:hidden;margin-top:5px}
#taskList .mini i{display:block;height:100%;background:linear-gradient(90deg,#a57b38,#f1d18b);border-radius:6px}
#taskList .taskDone .mini i{background:#83b89a}
#taskList .taskState{font-size:10px;line-height:1.2}
#game .arcadeCards{display:grid;gap:8px}
#game .goldFeature{margin:0;position:relative}
#game .goldCopy{padding:12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;align-items:center}
#game .goldCopy strong,#game .goldCopy span{grid-column:1}
#game .goldPlay{grid-column:2;grid-row:1/3;align-self:center}
#top #podium .step{position:relative;border-bottom:4px solid var(--c);box-shadow:inset 0 3px 0 #ffffff12,0 5px 0 #08090b,0 8px 12px #0008}
#top .line{background:#141519;border:1px solid #ffffff0d;border-radius:10px;margin:4px 0;padding:7px}
#profile .profileHero{position:relative;overflow:hidden;background:linear-gradient(125deg,#3b2c19,#16171b 48%,#0d0e12)}
#profile .profileHero::before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(125deg,transparent 0 24px,#d5b77906 24px 25px)}
#profile .profileIdentity,#profile .profileBalance{position:relative}
#profile .profileIdentity{padding-bottom:8px;border-bottom:1px solid #d5b77930}
#friends .duo .card{position:relative;overflow:hidden;border-top:2px solid #d5b77977}
#friends .duo .card small{display:block;line-height:1.3}
#friends .duo .big{font-size:clamp(22px,6vw,30px)}
@media(prefers-reduced-motion:reduce){#home.working::before{animation:none}}


/* Compact premium detail pass */
#tasks>h3,#friends>h3{display:flex;align-items:center;gap:9px;text-align:start;margin:8px 0 12px}
#tasks>h3::before,#friends>h3::before{content:"";width:4px;height:18px;border-radius:4px;background:#d5b779;flex:none}
#tasks .taskSection{margin:10px 0 5px;text-transform:uppercase;letter-spacing:.7px}
#tasks .row,#tasks .ads{border-inline-start:2px solid #a88b5044}
#tasks .taskReady{border-inline-start-color:#e5c477}
#tasks .taskDone{border-inline-start-color:#75a78a}
#game .arcadeHero{position:relative;overflow:hidden;background:linear-gradient(115deg,#15161b,#33291c 50%,#15161b)}
#game .arcadeEmblem{display:inline-grid;place-items:center;width:30px;height:30px;border:1px solid #d5b77977;border-radius:9px;transform:rotate(45deg);color:#f1d18b}
#game .featureTag{background:#101114e8;border:1px solid #d5b77977;border-radius:5px;padding:4px 7px}
#game .goldPlay{white-space:nowrap;font-size:10px;padding:8px 9px}
#game .gameTiles{gap:6px}
#game .gameTile{border:1px dashed #d5b77938;background:#121318;border-radius:12px}
#friends .hero{position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 0%,#58401f,#17181c 72%);border:1px solid #d5b77955}
#friends .bonus{font-variant-numeric:tabular-nums;text-shadow:0 0 20px #d5b77944}
#friends .steps{display:grid;gap:6px}
#friends .steps li{display:flex;align-items:center;gap:9px;text-align:start}
#friends .steps li i{flex:none;border:1px solid #d5b77966;background:#211b13;color:#f2d18b}
#friends .linkRow{border:1px dashed #d5b77955;border-radius:12px;padding:5px}
#top .season{background:linear-gradient(115deg,#15161a,#302619,#15161a);border-color:#d5b77955}
#top #timer{font-variant-numeric:tabular-nums;letter-spacing:1px}
#top .me{border:1px solid #d5b77988;background:linear-gradient(100deg,#292117,#141519)}
#profile .profilePortrait{box-shadow:0 0 0 3px #d5b77922}
#profile .profileTabs{gap:4px}
#profile .profileTabs button{transition:background .15s,color .15s}
nav button[aria-current="page"] span{font-weight:700}
@media(prefers-reduced-motion:reduce){#profile .profileTabs button{transition:none}}

#top .me{color:#f1ece4}#top .me .gold{color:#e9c77b}
#friends .hero{position:relative;overflow:hidden;isolation:isolate}
#friends .hero::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--wolf) right -28px center/auto 135% no-repeat;opacity:.22;-webkit-mask-image:linear-gradient(90deg,transparent 15%,#000 85%);mask-image:linear-gradient(90deg,transparent 15%,#000 85%)}
#friends .hero .bonus{text-shadow:0 2px 14px #000}
@keyframes breathe{0%,100%{transform:scale(1) translateY(0);filter:brightness(1)}50%{transform:scale(1.035) translateY(-5px);filter:brightness(1.09)}}
#home .scene{transform-origin:50% 62%;will-change:transform;animation:breathe 4.6s ease-in-out infinite}
#home.working .scene{animation-duration:3s}
@media (prefers-reduced-motion:reduce){#home .scene{animation:none}}

/* Unified palette, based on live mobile screenshots */
:root{--wb-bg:#090a0c;--wb-card:#17181c;--wb-gold:#d4af60;--wb-text:#f3f0e8;--wb-muted:#a5a6ad;--wb-border:#d4af6040;--wb-action:linear-gradient(145deg,#f3d998,#c39a4d)}
#game .arcadeHero,#game .arcadeMore,#game .arcadeLocked,#friends .hero,#top .season{background:radial-gradient(ellipse at top,#30271a,var(--wb-card) 75%);border:1px solid var(--wb-border);box-shadow:none}
#game .arcadeHero{padding:8px 10px;margin-bottom:8px}
#game .arcadeHero h2{font-size:22px}
#game .arcadeEmblem{width:24px;height:24px}
#game .arcadeCards{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:8px}
#game .goldFeature{min-width:0;border-color:var(--wb-border);background:var(--wb-card)}
#game .goldArt{height:clamp(100px,35vw,160px)}
#game .goldArt img{width:100%;height:100%;object-fit:cover}
#game .goldCopy{display:flex;flex-direction:column;align-items:stretch;text-align:center;padding:9px;gap:5px}
#game .goldCopy strong{font-size:clamp(14px,4vw,19px);line-height:1.15;letter-spacing:.5px}
#game .goldCopy span{font-size:11px;color:var(--wb-muted)}
#game .goldPlay,#friends #share{background:var(--wb-action);color:#171109;border:1px solid #efd29a;box-shadow:none}
#game .arcadeLocked{color:var(--wb-muted);min-width:0}
#game .arcadeLocked svg{width:26px;height:26px;fill:none;stroke:var(--wb-gold);stroke-width:1.7}
#game .arcadeMore{padding:9px;margin:8px 0}
#game .gameTile{color:var(--wb-muted);border-color:var(--wb-border)}
#game .gameTile svg{stroke:var(--wb-gold)}
#tasks #taskList .row.taskDone,#tasks .ads:has(button:disabled){background:var(--wb-card);border-color:#79b59538}
#tasks #taskList .row{padding:7px 8px;gap:7px;margin-block:5px}
#tasks .taskState{font-size:10px}
#tasks .taskDone .taskIcon,#tasks .taskDone .taskState{color:#86c6a4}
#friends .linkRow{border:1px solid var(--wb-border)}
#friends #link{border:0;background:transparent}
#friends #share{font-weight:800}
#top .me{background:var(--wb-card);border-color:var(--wb-gold)}
#top .line{padding:6px 8px;margin:3px 0}
nav button:not([data-page=game]).on{outline:none;border:1px solid transparent;box-shadow:none;background:#d4af6014;color:var(--wb-gold)}
nav button:not([data-page=game]).on::before{display:block;background:var(--wb-gold)}
nav button:not([data-page=game]){border:1px solid transparent}
nav button:not([data-page=game]) svg{width:22px;height:22px}
nav button:focus-visible{outline:2px solid var(--wb-gold)}


/* Welcome screen: match the current black and gold WolfBoss identity */
#splash{background:radial-gradient(ellipse at 50% 38%,#302417 0%,#14120f 36%,#090a0c 72%);gap:12px;isolation:isolate}
#splash .emblem{filter:drop-shadow(0 0 22px #d4af6033)}
#splash .ring{background:conic-gradient(from 0deg,#4a3820 0%,#d4af60 22%,#fff0b9 29%,#4a3820 43%,#4a3820 60%,#d4af60 82%,#4a3820 100%);animation:spin 3.8s linear infinite}
#splash #art{background:#090a0c;border:1px solid #d4af6070}
#splash h1{color:#f3f0e8;text-shadow:0 2px 22px #d4af6030;font-size:clamp(24px,7vw,34px);letter-spacing:5px;text-indent:5px}
#splash h1 em{color:#e5c47e;text-shadow:0 0 18px #d4af6040}
#splash .rule{background:linear-gradient(90deg,transparent,#d4af60,transparent);box-shadow:none;height:1px;width:min(42vw,160px)}
#splash p{color:#b8aa90;letter-spacing:2.5px}
#splash #loader{width:min(65vw,240px);margin-top:16px}
#splash #loader .bar{height:5px;border:1px solid #d4af6040;background:#211d17;border-radius:10px;overflow:hidden}
#splash #loadFill{background:linear-gradient(90deg,#9e7838,#f6dda0);box-shadow:0 0 8px #d4af6066;border-radius:10px}
#splash #percent{color:#d4af60;font-variant-numeric:tabular-nums;letter-spacing:2px}
@media(prefers-reduced-motion:reduce){#splash .ring,#splash h1,#splash p{animation:none}}


/* Lightweight character interaction, without replacing the existing artwork */
#home .scene{cursor:pointer;touch-action:manipulation;transform-origin:50% 65%;animation:wbWolfIdle 5s ease-in-out infinite}
#home.working .scene{animation:wbWolfMine 3.4s ease-in-out infinite}
#home.ripe .scene{animation:wbWolfReady 2.6s ease-in-out infinite}
#home .scene.wolfTap{animation:wbWolfTap .48s ease-out both}
#home .scene.wolfReward{animation:wbWolfReward .85s ease-out both}
#home .scene:focus-visible{outline:2px solid #d4af60;outline-offset:-3px}
@keyframes wbWolfIdle{0%,100%{transform:scale(1)}50%{transform:scale(1.018) translateY(-2px)}}
@keyframes wbWolfMine{0%,100%{transform:scale(1);filter:brightness(1)}50%{transform:scale(1.025) translateY(-3px);filter:brightness(1.08)}}
@keyframes wbWolfReady{0%,100%{filter:brightness(1)}50%{filter:brightness(1.13) drop-shadow(0 0 12px #d4af6066)}}
@keyframes wbWolfTap{0%,100%{transform:scale(1)}40%{transform:scale(.985) rotate(-.7deg)}70%{transform:scale(1.025) rotate(.5deg)}}
@keyframes wbWolfReward{0%,100%{transform:scale(1);filter:brightness(1)}35%{transform:scale(1.035) translateY(-4px);filter:brightness(1.22) drop-shadow(0 0 16px #d4af6088)}}
@media(prefers-reduced-motion:reduce){#home .scene,#home.working .scene,#home.ripe .scene,#home .scene.wolfTap,#home .scene.wolfReward{animation:none;will-change:auto}}


#home .scene,#home.working .scene,#home.ripe .scene{animation:none;transform:none;will-change:auto}

#home .scene.wolfFallback{animation:wbFallbackMotion 4s ease-in-out infinite;transform-origin:50% 65%}
@keyframes wbFallbackMotion{0%,100%{transform:scale(1)}50%{transform:scale(1.035) translateY(-3px)}}
@media(prefers-reduced-motion:reduce){#home .scene.wolfFallback{animation:none}}
#home .scene.wolfMotionOverride.wolfFallback{animation:wbFallbackMotion 4s ease-in-out infinite!important;transform-origin:50% 65%}
.wolfMotionRow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0;padding:8px 12px;border:1px solid #343027;border-radius:12px;background:#17181c;color:#e5c47e;font-size:12px}.wolfMotionRow select{background:#202126;color:#f3f0e8;border:1px solid #55482e;border-radius:7px;padding:5px 12px;font:inherit}
/* Arcade feature layout */
#game .arcadeHero{display:flex;align-items:center;justify-content:space-between;text-align:left;padding:10px 14px;margin:0 0 10px;border-radius:14px;background:linear-gradient(110deg,#242017,#131418 75%)}
#game .arcadeEyebrow{font-size:9px;letter-spacing:1.6px;color:#bda16a}
#game .arcadeHero h2{font-size:24px;margin:3px 0;line-height:1.1}
#game .arcadeHero p{font-size:9px;margin:3px 0}
#game .arcadeCount{border-left:1px solid #bda16a44;padding-left:15px;color:#f3d797;font-size:25px;font-weight:800;line-height:1;text-align:center}
#game .arcadeCount small{font-size:9px;letter-spacing:1px}
#game .arcadeGold{display:block;width:100%;padding:0;overflow:hidden;border:1px solid #a58a5266;border-radius:16px;background:#17181c;text-align:left;box-shadow:0 8px 22px #0004}
#game .arcadeGold .goldArt{position:relative;width:100%;height:clamp(130px,26vh,230px);aspect-ratio:auto;overflow:hidden;background:#090a0c}
#game .arcadeGold .goldArt img{width:100%;height:100%;object-fit:cover;object-position:50% 35%}
#game .arcadeGold .goldArt:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#090a0cee,transparent 65%);pointer-events:none}
#game .featureTag{position:absolute;top:10px;left:10px;z-index:2;font-size:9px;letter-spacing:1px;background:#101114e8;color:#f3d797;border:1px solid #a58a52;border-radius:5px;padding:5px 8px}
#game .arcadeArtTitle{position:absolute;bottom:12px;left:14px;z-index:2;display:grid;gap:3px;color:#f5d88d}
#game .arcadeArtTitle small{font-size:9px;letter-spacing:1.3px}
#game .arcadeArtTitle strong{font-size:clamp(24px,8vw,36px);font-style:italic;line-height:1;text-shadow:0 2px 10px #000}
#game .arcadeGold .goldCopy{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px;text-align:left}
#game .arcadeMeta{display:grid;gap:5px;min-width:0;color:#eee;font-size:11px}
#game .arcadeMeta small{font-size:9px;color:#bda16a;letter-spacing:.5px}
#game .arcadeGold .goldPlay{flex:none;margin:0;padding:11px 12px;font-size:11px;white-space:nowrap;border-radius:8px;background:linear-gradient(145deg,#f6dfa0,#c79b49);color:#161109}
#game .arcadeMore{display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left;background:none;border:0;padding:10px 0 4px;margin:4px 0}
#game .arcadeMore b{font-size:12px;color:#f3d797;letter-spacing:1px}
#game .arcadeMore small{font-size:9px;text-align:right}
#game .gameTiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
#game .gameTile{min-width:0;padding:8px 4px;min-height:0;border-radius:10px;background:#15161a}
#game .gameTile svg{width:25px;height:25px}
#game .gameTile b{font-size:10px;overflow-wrap:anywhere}
#game .gameTile small{font-size:9px}
#game .hubFoot{font-size:9px;margin:6px 0}
#game .arcadeHero{padding:7px 12px}
#game .arcadeHero h2{font-size:21px}
#game .arcadeGold .goldArt{height:auto;aspect-ratio:3/2}
#game .arcadeGold .goldArt img{object-fit:contain;object-position:center}
#game .arcadeGold .goldArt:after{display:none}
#game .arcadeGold .goldCopy{display:grid;gap:6px;padding:8px 12px;text-align:center}
#game .arcadeGold .goldPlay{display:block;width:100%;box-sizing:border-box;text-align:center;padding:10px}
#game .gameTile{background:radial-gradient(ellipse at top,#33281a,#15161a 75%);border-color:#bda16a44}
#game .hubFoot{display:none}
 
#game{color:#f7e5ad;direction:ltr}
#game .refHero{display:flex;align-items:center;justify-content:space-between;text-align:center;background:radial-gradient(ellipse at center,#292218,#080909 78%);border-bottom:1px solid #9e783c66;padding:3px 4px 8px;margin-bottom:7px}
#game .refHero strong{font: bold clamp(16px,5vw,24px) Georgia,serif;color:#eee;letter-spacing:1px}
#game .refHero small{display:block;letter-spacing:4px;color:#e6bd65;font-size:9px}
#game .refCrown{font-size:20px;color:#efc76d;line-height:1}
#game .refFlag{color:#b88b38;font-size:25px;background:linear-gradient(90deg,#080909,#282116,#080909);border:1px solid #795b2b;clip-path:polygon(0 0,100% 0,100% 80%,50% 100%,0 80%);padding:12px 6px 18px}
#game .refHero h2{font-size:clamp(20px,6vw,29px);font-style:italic;margin:7px 0 2px;color:#f1cb72;line-height:1}
#game .refHero p{font-size:8px;letter-spacing:1.6px;margin:4px 0}
#game .refGold{display:block;width:100%;padding:0;overflow:hidden;border:1px solid #d9a748;border-radius:15px;background:#0c0c0b;color:#f8e4ab;box-shadow:0 2px 8px #d99b3666;text-align:center}
#game .refArt{position:relative;height:clamp(110px,23vh,260px);overflow:hidden}
#game .refArt img{width:100%;height:100%;object-fit:cover;object-position:center 40%}
#game .refArt:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 60%,#0c0c0b)}
#game .refTag{position:absolute;z-index:1;left:10px;top:10px;border:1px solid #caa557;border-radius:5px;background:#090909bb;padding:4px 6px;font-size:10px}
#game .refCopy{position:relative;margin-top:-18px;padding:0 8px 10px}
#game .refCopy>strong{font:bold italic clamp(25px,8vw,38px) Georgia,serif;color:#f5c85c;text-shadow:0 2px #754307,0 0 9px #e9a62a}
#game .refCopy p{font-size:11px;margin:4px 0 8px}
#game .refMeta{display:flex;justify-content:center;gap:5px;margin-bottom:10px}
#game .refMeta span{font-size:clamp(8px,2.4vw,11px);white-space:nowrap;border:1px solid #ffffff18;border-radius:20px;padding:5px 7px;background:#151515}
#game .refPlay{display:block;width:52%;margin:auto;padding:10px 4px;border-radius:12px;color:#100b04;background:linear-gradient(#ffe49a,#bd790d);border:1px solid #ffdf85;box-shadow:0 0 12px #e8aa39;font-size:14px}
#game .refMore{display:flex;align-items:center;gap:10px;justify-content:center;margin:12px 0 9px;color:#fff;font-size:15px}
#game .refMore i{height:1px;flex:1;background:linear-gradient(90deg,transparent,#c7a45e,transparent)}
#game .refTiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
#game .refTile{display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 2px;border:1px solid #ffffff24;border-radius:13px;background:radial-gradient(ellipse at top,#3a1714,#101111 75%);text-align:center}
#game .refTile.t1{background:radial-gradient(ellipse at top,#153044,#101111 75%)}
#game .refTile.t2{background:radial-gradient(ellipse at top,#351b47,#101111 75%)}
#game .refTile svg{width:24px;height:24px;fill:none;stroke:#e6bc62;stroke-width:1.5;stroke-linejoin:round}
#game .refTile.t2>svg:first-child{stroke:#e19bf6}
#game .refTile b{font-size:clamp(9px,2.8vw,13px);color:white;white-space:nowrap}
#game .refTile .refLock{width:16px;height:16px}
#game .refTile small{font-size:8px;color:#e9c76d}

/* Reference palette: black, warm metallic gold, neutral white */
:root{--wb-bg:#050606;--wb-card:#10100f;--wb-gold:#f2cc72;--wb-text:#f5f4f1;--wb-muted:#96979f;--wb-border:#a7823c66;--wb-action:linear-gradient(180deg,#ffe69b 0%,#e9b548 48%,#b9770b 100%)}
body{--ivory:#f5f4f1;--blue:#f2cc72;--red:#c58c29;--panel:#10100f;--rim:linear-gradient(90deg,#80591f,#f3d17b,#80591f);background:#050606;color:var(--wb-text)}
header.profile{background:radial-gradient(ellipse at 50% 0%,#252015,#080909 80%);border-color:#29251c}
.card,#home .score,body[data-page=home] .score,#friends .duo .card,#friends .hero,#top .season,#top .me,.profileHero,.profileTabs,.wolfMotionRow,#sheet .panel{background:linear-gradient(155deg,#191711,#0d0e0e 70%);border-color:#8b713b55;box-shadow:inset 0 1px 0 #ffffff0b}
.gold,#points,body[data-page=home] .score #points,.wb-unit,.profileBalance strong,.badge{color:#f2cc72;text-shadow:0 0 9px #d6a13735}
.avatar,.profilePortrait{border-color:#e5b956;background:linear-gradient(135deg,#f4d17a,#8c5d1d);box-shadow:0 0 8px #c58c2933}
.bar,.profileTrack,.cycle{background:#181713;border-color:#62502d66}
.bar i,.cycle i,.profileTrack i,#splash #loadFill{background:linear-gradient(90deg,#a66b10,#efbd4c,#fff0b2);box-shadow:0 0 7px #eab33b66}
.cta:not(:disabled),#home #btn:not(:disabled),#friends #share:not(:disabled),#tasks button:not(:disabled),#sheet .cta:not(:disabled),.profileTabs button.selected{background:var(--wb-action);color:#100b04;border-color:#ffe39a;box-shadow:inset 0 1px 2px #fff0b7,0 0 10px #dba32c55}
.tool,#headerGram,.wolfMotionRow select{background:#111110;border-color:#373128;color:#f5f4f1}
nav{background:#080909;border-color:#38352d;box-shadow:inset 0 1px 0 #ffffff0b}
nav button:not(.on):not([data-page=game]){background:transparent;color:#96979f;border-color:transparent;box-shadow:none}
nav button.on,nav button:not([data-page=game]).on,nav button[data-page=game],nav button[data-page=game].on{background:var(--wb-action);color:#100b04;border-color:#ffe39a;box-shadow:inset 0 1px 2px #fff0b7,0 0 12px #e9ac3855}
nav button.on svg,nav button:not([data-page=game]).on svg,nav button[data-page=game] svg{color:#100b04}
nav button.on::before,nav button:not([data-page=game]).on::before{background:transparent}
#splash{background:radial-gradient(ellipse at 50% 38%,#292015,#050606 72%)}
#tasks .taskDone .taskIcon,#tasks .taskDone .taskState{color:#86c6a4}

/* Compact arcade composition for Telegram mobile viewport */
#game.on{display:flex;flex-direction:column;gap:6px;min-height:0}
#game .refHero{flex:none;margin:0;padding:2px 5px 5px}
#game .refHero h2{margin:3px 0 2px;font-size:clamp(18px,5.6vw,26px)}
#game .refHero p{margin:2px 0;font-size:8px}
#game .refHero strong{font-size:clamp(16px,4.8vw,23px)}
#game .refCrown{font-size:16px}
#game .refFlag{padding:8px 5px 12px}
#game .refFlag svg{width:25px;height:30px;fill:none;stroke:#e3b65c;stroke-width:1.5}
#game .refHero h2 svg{width:1.1em;height:1em;vertical-align:-.08em;fill:none;stroke:currentColor;stroke-width:1.8}
#game .refGold{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between}
#game .refArt{flex:1;min-height:64px;height:auto}
#game .refArt img{position:absolute;inset:0;object-fit:contain;object-position:center top}
#game .refArt{background:#0b0b0a}
#game .refCopy{flex:none;margin-top:-10px;padding:0 6px 7px}
#game .refCopy>strong{font-size:clamp(23px,7vw,33px)}
#game .refCopy p{margin:2px 0 5px}
#game .refMeta{margin-bottom:6px;gap:4px}
#game .refMeta span{padding:3px 5px}
#game .refPlay{padding:7px 4px;font-size:13px}
#game .refMore{flex:none;margin:2px 0;font-size:14px}
#game .refTiles{flex:none;gap:6px}
#game .refTile{padding:5px 2px;gap:3px}
#game .refTile>svg{width:20px;height:20px}
#game .refTile .refLock{width:13px;height:13px}
#game .refTile small{font-size:7px}

/* Keep the arcade header and artwork within the available page viewport. */
#game.on{justify-content:flex-start;align-items:stretch;overflow-y:auto;overscroll-behavior:contain;padding-top:3px;padding-bottom:5px;gap:5px}
#game .refHero{flex:0 0 auto;min-height:0;padding:3px 5px 5px}
#game .refGold{flex:1 0 180px;min-height:180px;align-items:stretch}
#game .refArt{flex:1 1 auto;width:100%;min-height:95px}
#game .refArt img{object-fit:contain;object-position:center center}
#game .refArt:after{background:linear-gradient(transparent 90%,#0c0c0b)}
#game .refCopy{margin-top:0;padding:2px 6px 7px}
#game .refCopy p{margin:2px 0 5px}
#game .refTiles{flex:0 0 auto}
#game .refTag{font-size:9px;padding:3px 5px}
</style>
</head>
<body data-page="home">
<button id="fab" aria-label="Daily rewards"><svg viewBox="0 0 24 24"><path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C9 7 7 6 7 4.500C7 2 11 2 12 7C13 2 17 2 17 4.500C17 6 15 7 12 7"/></svg><i id="dot" hidden></i></button>
<div id="sheet" hidden>
  <div class="panel">
    <div class="sheetHead"><h3 data-t="gifts"></h3><button id="closeSheet" aria-label="Close">✕</button></div>
  <div class="card">
    <div class="head"><b data-t="checkin"></b><small id="streakText"></small></div>
    <div id="week"></div>
    <button id="checkBtn" class="cta"></button>
  </div>
  <div class="card">
    <div class="head"><b data-t="wheelTitle"></b><small data-t="wheelNote"></small></div>
    <div class="wheelBox"><i class="pointer"></i><div id="wheel"></div><span class="hub">WB</span></div><div id="wheelWinLabel" class="wheelWinLabel" aria-live="polite"></div>
    <button id="spinBtn" class="cta"></button>
  </div>
  </div>
</div>
<div id="toast" role="status"></div><div id="communityMaintenance" style="color:#e9b76a;font-size:11px;text-align:center"></div>
<div id="splash" role="status">
  <div class="emblem"><i class="ring"></i><div id="art"></div></div>
  <h1>WOLF <em>BOSS</em></h1>
  <div class="rule"></div>
  <p data-t="welcome"></p>
  <div id="loader"><div class="bar"><i id="loadFill"></i></div><small id="percent">0%</small></div>
</div>
<header class="card profile">
  <div class="who">
    <div class="avatar profileEntry" id="profileEntry" role="button" tabindex="0" aria-label="Profile"><span id="initial">🐺</span><img id="photo" alt="" referrerpolicy="no-referrer" hidden></div>
    <div class="info"><div id="name">...</div><span class="badge" id="level"></span></div>
    <div class="score"><div class="gold"><span id="points">0</span><span class="wb-unit">WB</span></div><small data-t="balance" hidden></small></div>
    <button id="headerGram" aria-label="Wallet balance"><svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#30A1F5" d="M32 3 59 22 48 59H16L5 22Z"/><path fill="#fff" d="M32 14 37.2 26.8 50 32 37.2 37.2 32 50 26.8 37.2 14 32 26.8 26.8Z"/></svg><bdi id="headerGramValue">—</bdi><span>GRAM</span></button>
    <button class="tool" id="mute" aria-label="Sound"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="waves" d="M16 9q2 3 0 6M19 6q4 6 0 12"/><path class="cross" d="M16 9l5 6M21 9l-5 6"/></svg></button>
    <button class="tool" id="lang" aria-label="Language">EN</button>
  </div>
  <div class="bar"><i id="fill"></i></div>
  <div class="meta"><small><span data-t="next"></span> <bdi id="step">0 / 500</bdi></small><small><span data-t="prize"></span> <bdi id="prize">+20</bdi></small></div>
</header>
<div id="langMenu" hidden>
  <button data-lang="en">English</button>
  <button data-lang="ar">العربية</button>
  <button data-lang="ru">Русский</button>
</div>

<section class="page on" id="home">
  <img class="scene" alt="Wolf Boss" draggable="false" src="data:image/webp;base64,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">
  <div class="chips"><span class="miningDial" id="miningDial" aria-hidden="true"><i></i></span><p id="status">...</p><b id="digPct"></b><span class="chip"><bdi>+${REWARD} / ${WAIT / 3600}H</bdi></span></div>
  <div class="bar cycle"><i id="cycle"></i></div>
  <button id="wallet" aria-label="Wallet"><svg viewBox="0 0 24 24"><path d="M3 7h16v13H3zM3 7l13-3v3M15 13.500h4"/></svg><span id="walletText"></span></button>
  <button id="btn" disabled>...</button>
</section>

<section class="page" id="tasks">
  <h3 data-t="tasksTitle"></h3><h4 id="dailyTaskHeading" class="taskSection"></h4>
  <div class="card ads">
    <i class="taskIcon"><svg viewBox="0 0 24 24"><path d="M3 5h18v12H3zM10 8l5 3-5 3zM8 21h8"/></svg></i>
    <div class="grow"><b data-t="adTitle"></b><small id="adText"></small></div>
    <button id="adBtn" disabled></button>
  </div>
  <div id="taskList"></div>
</section>

<section class="page" id="game">
<div class="refHero"><span class="refFlag"><svg viewBox="0 0 32 36" aria-hidden="true"><path d="M4 3l9 7h6l9-7-2 17-10 13L6 20zM4 3l8 15 4 15 4-15 8-15M8 15l5 3m11-3-5 3M13 25h6l-3 4z"/></svg></span><div><div class="refCrown">♛</div><strong>WOLFBOSS</strong><small>ARCADE</small><h2><svg viewBox="0 0 32 24" aria-hidden="true"><path d="M8 4h16c4 0 6 5 7 13s-4 6-8 1H9c-4 5-9 7-8-1S4 4 8 4zM7 10h8m-4-4v8m11-5h2m2 4h2"/></svg> THE GAME</h2><p>PLAY · EARN · LEVEL UP</p></div><span class="refFlag"><svg viewBox="0 0 32 36" aria-hidden="true"><path d="M4 3l9 7h6l9-7-2 17-10 13L6 20zM4 3l8 15 4 15 4-15 8-15M8 15l5 3m11-3-5 3M13 25h6l-3 4z"/></svg></span></div>
<button class="refGold" onclick="openGoldRush()"><div class="refArt"><img src="https://raw.githubusercontent.com/dzxback-glitch/wolfboss/main/gold-rush-new.png" alt="Gold Rush"><span class="refTag">01 / GOLD RUSH</span></div><div class="refCopy"><p>⚒ Find gold. Earn WB. ⚒</p><div class="refMeta"><span>♛ 10 Levels</span><span>▤ Big Rewards</span><span>▥ 1.4x Combo</span></div><b class="refPlay">▶ PLAY NOW</b></div></button>
<div class="refMore"><i></i><b>MORE GAMES</b><i></i></div><div class="refTiles"><div class="refTile t0"><svg viewBox="0 0 32 32"><path d="M4 3l24 24-4 3L2 8zM28 3L4 27l4 3L30 8z"/></svg><b>WOLF ARENA</b><svg class="refLock" viewBox="0 0 24 24"><path d="M6 10V7a6 6 0 0 1 12 0v3M4 10h16v12H4zM12 14v4"/></svg><small>COMING SOON</small></div><div class="refTile t1"><svg viewBox="0 0 32 32"><path d="M16 2v8m0 12v8M2 16h8m12 0h8M16 6a10 10 0 1 0 0 20 10 10 0 1 0 0-20"/></svg><b>WOLF HUNT</b><svg class="refLock" viewBox="0 0 24 24"><path d="M6 10V7a6 6 0 0 1 12 0v3M4 10h16v12H4zM12 14v4"/></svg><small>COMING SOON</small></div><div class="refTile t2"><svg viewBox="0 0 32 32"><path d="M3 9l13-6 13 6v14l-13 6-13-6zM3 9l13 7 13-7M16 16v13M9 14v2m14-2v2"/></svg><b>LUCKY SPIN</b><svg class="refLock" viewBox="0 0 24 24"><path d="M6 10V7a6 6 0 0 1 12 0v3M4 10h16v12H4zM12 14v4"/></svg><small>COMING SOON</small></div></div></section>
<section class="page" id="profile">
  <div class="profileTop"><h3 data-t="profileTitle"></h3><button id="profileBack" data-t="backHome"></button></div>
<div class="profileHero"><div class="profileIdentity"><div class="profilePortrait"><span id="profileInitial">🐺</span><img id="profilePhoto" alt="" referrerpolicy="no-referrer" hidden></div><div class="profileIdentityText"><b id="profileName">—</b><small id="profileLevel">—</small></div></div><div class="profileBalance"><small data-t="profilePoints"></small><strong><bdi id="profileWB">0</bdi> <span>WB</span></strong></div><div class="profileTrack"><i id="profileProgress"></i></div><small id="profileProgressText"></small></div>
<div class="wolfMotionRow"><label for="wolfMotionSetting">Wolf motion</label><select id="wolfMotionSetting"><option value="auto">Auto</option><option value="on">On</option><option value="off">Off</option></select></div><div class="profileTabs" role="group"><button class="selected" data-profile-tab="wallet" data-t="purse"></button><button data-profile-tab="swap" data-t="swap"></button><button data-profile-tab="withdraw" data-t="withdrawTitle"></button></div><div id="profileWalletPanel">
  <div class="card price">
    <span class="coinG"><svg viewBox="0 0 64 64" role="img" aria-label="GRAM"><path fill="#30A1F5" d="M32 3 59 22 48 59H16L5 22Z"/><path fill="#fff" d="M32 14 37.2 26.8 50 32 37.2 37.2 32 50 26.8 37.2 14 32 26.8 26.8Z"/></svg></span>
    <div class="grow"><b>GRAM</b><small data-t="priceLabel"></small></div>
    <div class="cost"><bdi id="gramPrice">...</bdi><small><bdi id="gramChange"></bdi></small></div>
  </div>
  <div class="card purse">
    <div class="head"><b data-t="purse"></b><small id="purseAddress"></small></div>
    <div id="purseOff">
      <small data-t="purseHint"></small>
      <button id="swapConnect" class="cta"></button>
    </div>
    <div id="purseOn" hidden>
      <small data-t="gramBalance"></small>
      <div class="gramLine"><bdi id="gramBalance">...</bdi><span class="token"><i class="gram"><svg viewBox="0 0 64 64" role="img" aria-label="GRAM"><path fill="#30A1F5" d="M32 3 59 22 48 59H16L5 22Z"/><path fill="#fff" d="M32 14 37.2 26.8 50 32 37.2 37.2 32 50 26.8 37.2 14 32 26.8 26.8Z"/></svg></i>GRAM</span></div>
      <bdi id="gramUsd"></bdi>
      <small id="balanceError" data-t="balanceFail" hidden></small>
      <div class="purseActions"><button id="refresh" data-t="refresh"></button><button id="unlink" data-t="unlink"></button></div>
    </div>
  </div>
</div><div id="profileSwapPanel" hidden><div class="head"><b data-t="swapTitle"></b><span class="soon" data-t="soon"></span></div>
  <div class="box">
    <small data-t="from"></small>
    <div class="amount"><bdi id="swapWB">0</bdi><span class="token"><i class="wb">WB</i>WB</span></div>
  </div>
  <div class="arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg></div>
  <div class="box">
    <small data-t="to"></small>
    <div class="amount"><bdi>—</bdi><span class="token"><i class="gram"><svg viewBox="0 0 64 64" role="img" aria-label="GRAM"><path fill="#30A1F5" d="M32 3 59 22 48 59H16L5 22Z"/><path fill="#fff" d="M32 14 37.2 26.8 50 32 37.2 37.2 32 50 26.8 37.2 14 32 26.8 26.8Z"/></svg></i>GRAM</span></div>
  </div>
  <button class="cta" disabled data-t="soon"></button>
  <p class="note" data-t="swapNote"></p>
</div><div id="profileWithdrawPanel" hidden><div class="card withdrawCard"><div class="head"><b data-t="withdrawTitle"></b><span class="soon" data-t="soon"></span></div><p data-t="withdrawNote"></p><button class="cta" disabled data-t="soon"></button></div></div>
</section>

<section class="page" id="friends">
  <h3 data-t="inviteTitle"></h3>
  <div class="card hero">
    <div class="bonus">+${REF_REWARD}</div>
    <span data-t="inviteText"></span>
    <small data-t="inviteCap"></small>
  </div>
  <ol class="steps">
    <li><i>1</i><span data-t="step1"></span></li>
    <li><i>2</i><span data-t="step2"></span></li>
    <li><i>3</i><span data-t="step3"></span></li>
  </ol>
  <div class="duo">
    <div class="card"><small data-t="allRefs"></small><div class="big" id="allCount">0</div></div>
    <div class="card"><small data-t="goodRefs"></small><div class="big gold" id="count">0</div></div>
  </div>
  <div class="linkRow">
    <div id="link">...</div>
    <button id="copy"><svg viewBox="0 0 24 24"><path d="M9 9h11v11H9zM5 15H4V4h11v1"/></svg><span data-t="copy"></span></button>
  </div>
  <button id="share" data-t="share"></button>
</section>

<section class="page" id="top">
  <div class="card season">
    <svg class="cup" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v6a5 5 0 01-10 0zM7 6H3q0 5 4 5M17 6h4q0 5-4 5M12 15v5M8 21h8"/></svg>
    <small data-t="seasonEnds"></small>
    <div id="timer"><bdi>--</bdi></div>
    <small data-t="seasonNote"></small>
  </div>
  <div id="podium"></div>
  <div id="topList"></div>
  <div id="winners" class="card" hidden></div>
  <div class="card me"><span id="rank">...</span><b class="gold" id="myScore">0</b></div>
</section>

<nav aria-label="Navigation">
  <button data-page="home" class="on" aria-current="page"><svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/></svg><span data-t="home"></span></button>
  <button data-page="tasks"><svg viewBox="0 0 24 24"><path d="M9 4h6v3H9zM9 5H5v16h14V5h-4M8 13l3 3 5-6"/></svg><span data-t="tasks"></span></button>
  <button data-page="game"><svg viewBox="0 0 24 24"><path d="M7 6h10c3 0 4 2 5 6l1 4c0 3-2 4-4 2l-4-4H9l-4 4c-2 2-4 1-4-2l1-4c1-4 2-6 5-6zM5 10h6M8 7v6M16 9h1M19 12h1"/></svg><span data-t="game"></span></button>
  <button data-page="friends"><svg viewBox="0 0 24 24"><path d="M9 11a4 4 0 100-8 4 4 0 000 8zM2 21q1-7 7-7t7 7M17 4q4 3 0 7M19 14q3 2 3 7"/></svg><span data-t="friends"></span></button>
  <button data-page="top"><svg viewBox="0 0 24 24"><path d="M7 4h10v6a5 5 0 01-10 0zM7 6H3q0 5 4 5M17 6h4q0 5-4 5M12 15v5M8 21h8"/></svg><span data-t="top"></span></button>
</nav>
<script>
const app = window.Telegram.WebApp;
app.ready(); app.expand();
// اهتزاز خفيف
function buzz(kind) {
  try {
    const h = app.HapticFeedback;
    if (!h) return;
    if (kind === "tap") h.impactOccurred("light");
    else h.notificationOccurred(kind);
  } catch (e) {}
}
const $ = (id) => document.getElementById(id);
/* Paginate dynamic lists without changing their existing handlers or data. */
function installCompactPager(id,limit){
 const list=$(id);if(!list)return;
 const bar=document.createElement("div");bar.className="wbPager";bar.hidden=true;
 const prev=document.createElement("button"),next=document.createElement("button"),label=document.createElement("span");
 prev.type=next.type="button";prev.textContent="‹";next.textContent="›";prev.setAttribute("aria-label","Previous page");next.setAttribute("aria-label","Next page");bar.append(prev,label,next);list.after(bar);
 let page=0;
 function render(){const items=Array.from(list.children);const size=window.innerHeight<650?Math.max(2,limit-1):limit;const total=Math.max(1,Math.ceil(items.length/size));page=Math.min(page,total-1);items.forEach((el,i)=>{el.style.display=i>=page*size&&i<(page+1)*size?"":"none"});bar.hidden=total<=1;label.textContent=(page+1)+" / "+total;prev.disabled=page===0;next.disabled=page>=total-1}
 prev.onclick=()=>{page=Math.max(0,page-1);render()};next.onclick=()=>{page++;render()};new MutationObserver(render).observe(list,{childList:true});window.addEventListener("resize",render);render();
}
installCompactPager("topList",4);

const ICONS = {
  adBonus: "M3 5h18v12H3zM10 8l5 3-5 3zM8 21h8",
  group: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21q1-7 7-7t7 7M17 4q4 3 0 7M19 14q3 2 3 7",
  mine5: "M14 4q5 0 7 6M14 4Q8 4 5 9M14 4l-1 4L4 20",
  friends3: "M10 11a4 4 0 100-8 4 4 0 000 8zM3 21q1-7 7-7 3 0 5 2M18 14v6M15 17h6",
  friends5: "M10 11a4 4 0 100-8 4 4 0 000 8zM3 21q1-7 7-7t7 7M18 14v6M15 17h6",
  friends10: "M10 11a4 4 0 100-8 4 4 0 000 8zM3 21q1-7 7-7t7 7M18 14v6M15 17h6",
};
let end = 0, mining = false, busy = false, link = "", data = null, failed = false;

const TEXT = {
  en: {
    welcome: "Welcome to the pack", f1: "Dig & earn WB", f2: "Daily rewards", f3: "Lucky wheel", checkin: "Daily check-in", streak: "Streak: ", day: "Day ", checkBtn: "Check in", checkDone: "Come back tomorrow", wheelTitle: "Lucky wheel", wheelNote: "1 free spin a day", spinBtn: "Spin", won: "You won ", prize: "Level reward", levelUp: "LEVEL UP! Level ", join: "Join", maxed: "Max level", notJoined: "Join the group first", checkFailed: "Could not check membership. Try later", connect: "Connect wallet", disconnect: "Disconnect wallet?", walletWait: "Wallet is loading, try again", enter: "Enter", level: "Level ", balance: "WB", next: "Next level", home: "Home", tasks: "Tasks", friends: "Friends", top: "Ranking",
    copy: "Copy", copied: "Link copied", copyFailed: "Could not copy the link", step1: "Send your link to a friend", step2: "Your friend finishes a first dig", step3: "You get ${REF_REWARD} WB", purse: "Your wallet", purseHint: "Connect wallet to see your GRAM balance. View only: nothing is signed or sent.", gramBalance: "Wallet balance", refresh: "Refresh", unlink: "Disconnect", balanceFail: "Could not load the balance. Try Refresh.",
    priceLabel: "Price in US dollars", gifts: "Daily rewards", adTitle: "Watch an ad", adSoon: "Ads are coming soon", watch: "Watch", adFail: "No ad right now, or it was not finished", swap: "Swap", swapTitle: "Swap WB to GRAM", soon: "Coming soon", from: "From", to: "To", swapNote: "Swap is not available yet. No rate or date has been set. WB are in-game units with no cash value.",
    tasksTitle: "MISSIONS", inviteTitle: "INVITE YOUR CREW", topTitle: "TOP PLAYERS",
    inviteText: "Each new friend who finishes a first dig gives you ${REF_REWARD} WB",
    inviteCap: "Limit: ${REF_MAX} friends", allRefs: "All referrals", goodRefs: "Successful", seasonEnds: "SEASON ENDS IN", seasonNote: "Top 10 win bonus WB", winnersTitle: "Last season: ", dayUnit: "d ", share: "Send invite",
    shareText: "Come play Wolf Boss with me 🐺", points: " WB", claim: "Claim", rank: "Your rank: ",
    start: "Start digging", collect: "Claim ${REWARD} WB", ready: "The boss is ready",
    digging: "The wolf is digging...", finished: "Digging complete!", error: "Something went wrong. Reopen the game from the bot",
    task: { adBonus: "Watch 10 ads daily", group: "Join our group", daily: "Daily reward", mine5: "Finish 5 digs", friends3: "Bring 3 active friends", friends5: "Bring 5 active friends", friends10: "Bring 10 active friends" },
  },
  ar: {
    welcome: "مرحبا بك في القطيع", f1: "احفر واجمع WB", f2: "مكافآت يومية", f3: "عجلة الحظ", checkin: "تسجيل الدخول اليومي", streak: "أيام متتالية: ", day: "اليوم ", checkBtn: "سجل دخولك", checkDone: "عد غدا", wheelTitle: "عجلة الحظ", wheelNote: "لفة مجانية كل يوم", spinBtn: "أدر العجلة", won: "ربحت ", prize: "جائزة المستوى", levelUp: "مستوى جديد! ", join: "انضم", maxed: "أعلى مستوى", notJoined: "انضم إلى المجموعة أولا", checkFailed: "تعذر التحقق من العضوية، حاول لاحقا", connect: "اربط محفظتك", disconnect: "هل تريد فصل المحفظة؟", walletWait: "المحفظة قيد التحميل، أعد المحاولة", enter: "ادخل", level: "المستوى ", balance: "WB", next: "المستوى التالي", home: "الرئيسية", tasks: "المهام", friends: "الأصحاب", top: "الترتيب",
    copy: "نسخ", copied: "تم نسخ الرابط", copyFailed: "تعذر نسخ الرابط", step1: "أرسل رابطك إلى صديق", step2: "صديقك يكمل أول حفر", step3: "تحصل على ${REF_REWARD} WB", purse: "محفظتك", purseHint: "اربط محفظتك لترى رصيدك من GRAM. للعرض فقط: لا توقيع ولا إرسال.", gramBalance: "رصيد المحفظة", refresh: "تحديث", unlink: "فصل", balanceFail: "تعذر تحميل الرصيد. اضغط تحديث.",
    priceLabel: "السعر بالدولار", gifts: "المكافآت اليومية", adTitle: "شاهد إعلانا", adSoon: "الإعلانات قريبا", watch: "شاهد", adFail: "لا يوجد إعلان الآن أو لم تكمله", swap: "التبديل", swapTitle: "تبديل WB إلى GRAM", soon: "قريبا", from: "من", to: "إلى", swapNote: "التبديل غير متاح حاليا، ولم يحدد أي سعر أو موعد. WB WB داخل اللعبة وليست لها قيمة مالية.",
    tasksTitle: "المهام", inviteTitle: "ادع أصدقاءك", topTitle: "أفضل اللاعبين",
    inviteText: "كل صديق جديد يكمل أول حفر يمنحك ${REF_REWARD} WB",
    inviteCap: "الحد الأقصى: ${REF_MAX} صديقا", allRefs: "كل الإحالات", goodRefs: "الإحالات الناجحة", seasonEnds: "ينتهي الموسم خلال", seasonNote: "أول 10 يربحون WBا إضافية", winnersTitle: "الموسم السابق: ", dayUnit: "ي ", share: "إرسال الدعوة",
    shareText: "تعال العب معي Wolf Boss 🐺", points: " WB", claim: "استلم", rank: "ترتيبك: ",
    start: "ابدأ الحفر", collect: "استلم ${REWARD} WB", ready: "الزعيم جاهز",
    digging: "الذئب يحفر...", finished: "اكتمل الحفر!", error: "حدث خطأ، أعد فتح اللعبة من البوت",
    task: { adBonus: "شاهد 10 إعلانات يوميا", group: "انضم إلى مجموعتنا", daily: "المكافأة اليومية", mine5: "أكمل الحفر 5 مرات", friends3: "ادع 3 أصدقاء نشطين", friends5: "ادع 5 أصدقاء نشطين", friends10: "ادع 10 أصدقاء نشطين" },
  },
  ru: {
    welcome: "Добро пожаловать в стаю", f1: "Копай и зарабатывай", f2: "Награды каждый день", f3: "Колесо удачи", checkin: "Ежедневный вход", streak: "Дней подряд: ", day: "День ", checkBtn: "Отметиться", checkDone: "Приходи завтра", wheelTitle: "Колесо удачи", wheelNote: "1 бесплатно в день", spinBtn: "Крутить", won: "Вы выиграли ", prize: "Бонус", levelUp: "НОВЫЙ УРОВЕНЬ! ", join: "Вступить", maxed: "Макс. уровень", notJoined: "Сначала вступите в группу", checkFailed: "Не удалось проверить. Попробуйте позже", connect: "Подключить кошелёк", disconnect: "Отключить кошелёк?", walletWait: "Кошелёк загружается, повторите", level: "Уровень ", balance: "WB", next: "До уровня", home: "Главная", tasks: "Задания", friends: "Друзья", top: "Рейтинг",
    copy: "Копировать", copied: "Ссылка скопирована", copyFailed: "Не удалось скопировать", step1: "Отправьте ссылку другу", step2: "Друг завершает первую добычу", step3: "Вы получаете ${REF_REWARD} WB", purse: "Ваш кошелёк", purseHint: "Подключите кошелёк, чтобы видеть баланс GRAM. Только просмотр: ничего не подписывается и не отправляется.", gramBalance: "Баланс кошелька", refresh: "Обновить", unlink: "Отключить", balanceFail: "Не удалось загрузить баланс. Нажмите «Обновить».",
    priceLabel: "Цена в долларах США", gifts: "Ежедневные награды", adTitle: "Смотреть рекламу", adSoon: "Реклама скоро появится", watch: "Смотреть", adFail: "Сейчас нет рекламы или она не досмотрена", swap: "Обмен", swapTitle: "Обмен WB на GRAM", soon: "Скоро", from: "Отдаёте", to: "Получаете", swapNote: "Обмен пока недоступен. Курс и дата не определены. WB — игровые единицы без денежной стоимости.",
    tasksTitle: "ЗАДАНИЯ", inviteTitle: "ПРИГЛАСИ ДРУЗЕЙ", topTitle: "ЛУЧШИЕ ИГРОКИ",
    inviteText: "За каждого нового друга, завершившего первую добычу, вы получите ${REF_REWARD} WB",
    inviteCap: "Лимит друзей: ${REF_MAX}", allRefs: "Все приглашённые", goodRefs: "Успешные", seasonEnds: "ДО КОНЦА СЕЗОНА", seasonNote: "Топ-10 получают бонусные WB", winnersTitle: "Прошлый сезон: ", dayUnit: "д ", share: "Пригласить",
    shareText: "Заходи играть со мной в Wolf Boss 🐺", points: " WB", claim: "Забрать", rank: "Ваше место: ",
    start: "Начать добычу", collect: "Забрать ${REWARD} WB", ready: "Босс готов",
    digging: "Волк копает...", finished: "Добыча завершена!", error: "Ошибка. Откройте игру из бота ещё раз",
    task: { adBonus: "Смотри 10 реклам в день", group: "Вступи в нашу группу", daily: "Ежедневная награда", mine5: "Заверши 5 добыч", friends3: "Пригласи 3 активных друзей", friends5: "Пригласи 5 активных друзей", friends10: "Пригласи 10 активных друзей" },
  },
};
// الحفظ في المتصفح (ممكن ما يخدمش في بعض الحالات)
const load = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
let lang = ["ar", "ru"].includes(load("lang3")) ? load("lang3") : "en";
Object.assign(TEXT.en,{game:"THE GAME",gameIntro:"A new chapter for the pack",gameComing:"Games in development",gameNote:"New games will appear here when ready.",profileTitle:"Profile",backHome:"Home",withdrawTitle:"Withdraw",withdrawNote:"Withdrawals are not available yet."});
Object.assign(TEXT.ar,{game:"THE GAME",gameIntro:"فصل جديد للقطيع",gameComing:"ألعاب قيد التطوير",gameNote:"ستظهر الألعاب الجديدة هنا عند جاهزيتها.",profileTitle:"الملف الشخصي",backHome:"الرئيسية",withdrawTitle:"السحب",withdrawNote:"السحب غير متاح حاليا."});
Object.assign(TEXT.ru,{game:"THE GAME",gameIntro:"Новая глава для стаи",gameComing:"Игры в разработке",gameNote:"Новые игры появятся здесь, когда будут готовы.",profileTitle:"Профиль",backHome:"Главная",withdrawTitle:"Вывод",withdrawNote:"Вывод пока недоступен."});
Object.assign(TEXT.en,{gameLibrary:"Game library",gameAvailable:"available",gameSlotOne:"Arena",gameSlotTwo:"Adventure",gameSlotThree:"Arcade",profilePoints:"Your WB points"});
Object.assign(TEXT.ar,{gameLibrary:"مكتبة الألعاب",gameAvailable:"متاحة",gameSlotOne:"الساحة",gameSlotTwo:"المغامرة",gameSlotThree:"أركيد",profilePoints:"رصيد نقاط WB"});
Object.assign(TEXT.ru,{gameLibrary:"Библиотека игр",gameAvailable:"доступно",gameSlotOne:"Арена",gameSlotTwo:"Приключения",gameSlotThree:"Аркада",profilePoints:"Ваши очки WB"});
const T = () => TEXT[lang];

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach((e) => { e.textContent = T()[e.dataset.t]; });
  $("lang").textContent = lang.toUpperCase();
  $("profileEntry").setAttribute("aria-label", T().profileTitle);
  document.querySelectorAll("#langMenu button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
  drawWallet();
  $("level").textContent = T().level + "1";
  if (data) render(data);
  draw();
}

// ربط المحفظة: قراءة العنوان برك، بلا أي دفع
let ton = null, address = "";

// الرصيد يتقرا من الشبكة بالعنوان برك (قراءة، بلا أي توقيع ولا دفع)
let raw = "", mainnet = true, gram = null, askedAt = 0;

// من نانو إلى GRAM، بأربع أرقام بعد الفاصلة بلا تدوير للفوق
function toGram(nano) {
  const n = BigInt(nano), one = BigInt(1000000000);
  const part = (n % one).toString().padStart(9, "0").slice(0, 4);
  let end = part.length;
  while (end && part[end - 1] === "0") end--;
  return (n / one).toString() + (end ? "." + part.slice(0, end) : "");
}

async function fetchBalance(wallet) {
  try {
    const r = await (await fetch("https://toncenter.com/api/v2/getAddressBalance?address=" + encodeURIComponent(wallet))).json();
    if (r.ok) return toGram(r.result);
  } catch (e) {}
  // مصدر ثاني إذا الأول مشغول
  const r = await fetch("https://tonapi.io/v2/accounts/" + encodeURIComponent(wallet));
  if (!r.ok) throw 0;
  return toGram((await r.json()).balance);
}

// سعر GRAM بالدولار (للعرض برك، وما عندو حتى علاقة بنقاط WB)
let price = null, change = "", pricedAt = 0;
const dollars = (n) => "$" + n.toFixed(n > 0 && n < 10 ? 4 : 2);

async function loadPrice(force) {
  if (!force && Date.now() - pricedAt < 60000) return;
  pricedAt = Date.now();
  try {
    const r = await fetch("https://tonapi.io/v2/rates?tokens=ton&currencies=usd");
    if (!r.ok) throw 0;
    const rate = (await r.json()).rates.TON;
    if (!(rate.prices.USD > 0)) throw 0;
    price = rate.prices.USD;
    change = String((rate.diff_24h || {}).USD || "");
  } catch (e) {
    price = false;
    change = "";
    pricedAt = 0;
  }
  drawPrice();
}

function drawPrice() {
  $("gramPrice").textContent = price === null ? "..." : price === false ? "—" : dollars(price);
  $("gramChange").textContent = change ? change + " 24h" : "";
  const down = change.startsWith("-") || change.charCodeAt(0) === 8722;
  $("gramChange").className = down ? "down" : "up";
  const have = typeof gram === "string" && price;
  $("gramUsd").textContent = have ? "≈ $" + (Number(gram) * price).toFixed(2) : "";
}

async function loadBalance(force) {
  if (!raw || (!force && Date.now() - askedAt < 15000)) return;
  askedAt = Date.now();
  const wallet = raw;
  gram = null;
  drawPurse();
  let result;
  try {
    if (!mainnet) throw 0;
    result = await fetchBalance(wallet);
  } catch (e) {
    result = false;
    askedAt = 0;
  }
  if (wallet !== raw) return; // تبدلت المحفظة في الوسط
  gram = result;
  drawPurse();
}

function drawPurse() {
  $("purseOff").hidden = !!address;
  $("purseOn").hidden = !address;
  $("purseAddress").textContent = address ? address.slice(0, 6) + "..." + address.slice(-4) : "";
  $("swapConnect").textContent = T().connect;
  $("gramBalance").textContent = gram === null ? "..." : gram === false ? "—" : gram;
  $("headerGramValue").textContent = !address ? "—" : gram === null ? "..." : gram === false ? "—" : Number(gram).toFixed(2);
  $("headerGram").title = T().gramBalance + ": " + $("headerGramValue").textContent;
  $("balanceError").hidden = gram !== false;
  drawPrice();
}

function drawWallet() {
  drawPurse();
  $("walletText").textContent = address ? "✓ " + address.slice(0, 6) + "..." + address.slice(-4) : T().connect;
  $("wallet").classList.toggle("linked", !!address);
}

function loadWallet() {
  const script = document.createElement("script");
  script.src = "https://unpkg.com/@tonconnect/ui@6.2.1/dist/tonconnect-ui.min.js";
  script.onload = () => {
    ton = new window.TON_CONNECT_UI.TonConnectUI({ manifestUrl: "${APP_ORIGIN}/tonconnect-manifest.json" });
    ton.onStatusChange((w) => {
      const next = w ? w.account.address : "";
      if (next !== raw) { gram = null; askedAt = 0; }
      raw = next;
      mainnet = !w || !w.account.chain || w.account.chain === "-239";
      address = raw && window.TON_CONNECT_UI.toUserFriendlyAddress ? window.TON_CONNECT_UI.toUserFriendlyAddress(raw) : raw;
      drawWallet();
      loadBalance();
    });
  };
  script.onerror = () => script.remove();
  document.head.append(script);
}

async function walletClick() {
  if (!ton) {
    $("status").textContent = T().walletWait;
    toast(T().walletWait);
    if (!document.querySelector("script[src*=tonconnect]")) loadWallet();
    return;
  }
  if (address) {
    const off = () => ton.disconnect();
    if (app.showConfirm) app.showConfirm(T().disconnect, (ok) => { if (ok) off(); });
    else off();
    return;
  }
  // باش ترجع للبوت بعد الموافقة في المحفظة
  if (link) ton.uiOptions = { actionsConfiguration: { twaReturnUrl: link.split("?")[0] } };
  await ton.openModal();
}

// الأصوات مصنوعة بالكود (بلا ملفات)
let ac = null, master = null, bus = null, noise = null, muted = load("muted") === "1";

// نوتة وحدة ناعمة: تطلع بسرعة وتطفى بالتدريج
function note(freq, t, length, volume, type, out, attack) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type || "sine";
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + (attack || 0.012));
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(out || master);
  o.start(t);
  o.stop(t + length + 0.05);
}

// خشخشة خفيفة (للإيقاع)
function brush(t, length, volume, freq) {
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  n.buffer = noise;
  f.type = "bandpass";
  f.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  n.connect(f).connect(g).connect(bus.music);
  n.start(t);
  n.stop(t + length + 0.05);
}

function setupSound() {
  master = ac.createGain();
  master.gain.value = 0.5; // قوة الصوت العامة
  master.connect(ac.destination);

  noise = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  const music = ac.createGain(), echo = ac.createDelay(1), back = ac.createGain(), soft = ac.createBiquadFilter();
  music.gain.value = 0.55; // الموسيقى خافتة
  music.connect(master);
  // صدى خفيف يعطي إحساس الليل
  echo.delayTime.value = EIGHTH * 1.5;
  back.gain.value = 0.32;
  soft.type = "lowpass";
  soft.frequency.value = 1800;
  echo.connect(soft).connect(back).connect(echo);
  back.connect(music);
  bus = { music, echo };
}

// لحن ليلي هادئ أصلي: بيانو كهربائي، باص دافي، وإيقاع خفيف
const EIGHTH = 60 / 76 / 2;
const BARS = [
  { bass: 73.42, chord: [174.61, 220, 261.63, 329.63] },
  { bass: 58.27, chord: [146.83, 174.61, 220, 293.66] },
  { bass: 98, chord: [233.08, 293.66, 349.23, 440] },
  { bass: 55, chord: [138.59, 196, 220, 329.63] },
];
const MELODY = { 3: 587.33, 6: 523.25, 11: 440, 19: 698.46, 22: 659.25, 24: 587.33, 28: 523.25 };

function musicStep(n, t) {
  const s = n % 8, bar = BARS[Math.floor(n / 8) % 4];
  if (s === 0 || s === 5) {
    bar.chord.forEach((f, i) => {
      const at = t + i * 0.018, long = s === 0 ? EIGHTH * 5 : EIGHTH * 2.6;
      note(f, at, long, s === 0 ? 0.11 : 0.07, "sine", bus.music);
      note(f * 2, at, long * 0.5, 0.018, "triangle", bus.music);
    });
  }
  if (s === 0 || s === 3 || s === 6) {
    const f = s === 6 ? bar.bass * 1.5 : bar.bass;
    note(f, t, EIGHTH * 2.4, 0.3, "sine", bus.music, 0.03);
    note(f * 2, t, EIGHTH * 1.2, 0.06, "triangle", bus.music);
  }
  if (s === 0 || s === 4) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.14);
    g.gain.setValueAtTime(s === 0 ? 0.28 : 0.18, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g).connect(bus.music);
    o.start(t);
    o.stop(t + 0.25);
  }
  if (s === 2 || s === 6) brush(t, 0.2, 0.09, 2400);
  brush(t, 0.035, s % 2 ? 0.035 : 0.018, 8000);
  const lead = MELODY[n % 32];
  if (lead) {
    note(lead, t, EIGHTH * 2.2, 0.07, "triangle", bus.music, 0.03);
    note(lead, t, EIGHTH * 2.2, 0.05, "sine", bus.echo, 0.03);
  }
}

function startAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx || muted) return;
  if (ac) { ac.resume(); return; }
  ac = new Ctx();
  setupSound();
  let n = 0, next = ac.currentTime + 0.15;
  setInterval(() => {
    while (next < ac.currentTime + 0.3) {
      musicStep(n++, next);
      next += EIGHTH;
    }
  }, 50);
}

// نقرة ناعمة قصيرة
function clickSound() {
  if (!ac || muted) return;
  const t = ac.currentTime;
  note(1180, t, 0.05, 0.22, "sine", master, 0.003);
  note(590, t, 0.08, 0.16, "sine", master, 0.003);
}

// رنة العملات كي يزيدو النقاط
function rewardSound(delay) {
  if (!ac || muted) return;
  [880, 1108.73, 1318.51, 1760].forEach((f, i) => {
    const t = ac.currentTime + delay + i * 0.07;
    note(f, t, 0.45, 0.2, "sine", master, 0.005);
    note(f * 2.01, t, 0.18, 0.05, "sine", master, 0.003);
  });
}

// المتصفح ما يخليش الصوت يبدا بلا لمسة
document.addEventListener("pointerdown", startAudio);
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  startAudio();
  clickSound();
}, true);
document.addEventListener("visibilitychange", () => {
  if (!ac) return;
  if (document.hidden || muted) ac.suspend();
  else ac.resume();
});

// الأسماء تتكتب بـ textContent برك (حماية)
function el(tag, cls, text) {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

let toastTimer;
function toast(text) {
  $("toast").textContent = text;
  $("toast").classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("on"), 3200);
}

let angle = 0;
function openSheet(open) {
  $("sheet").hidden = !open;
}
$("fab").onclick = () => openSheet(true);
$("closeSheet").onclick = () => openSheet(false);
$("sheet").onclick = (e) => { if (e.target === $("sheet")) openSheet(false); };

let adBusy = false;
let adLoadPromise = null;
function loadAdAttempt() {
  if (typeof window["show_"+data.ads.block] === "function") return Promise.resolve();
  return new Promise((done, fail) => {
    const script = document.createElement("script");
    script.src = "https://libtl.com/sdk.js";
    script.dataset.zone = data.ads.block;
    script.dataset.sdk = "show_"+data.ads.block;
    script.async = true;
    let settled = false;
    let timer, poll;
    function finish(error) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearInterval(poll);
      script.onload = script.onerror = null;
      if (error) { script.remove(); fail(error); }
      else done();
    }
    function check() {
      if (typeof window["show_"+data.ads.block] === "function") finish();
    }
    timer = setTimeout(() => finish(new Error("Ad SDK timeout")), 30000);
    poll = setInterval(check, 200);
    script.onload = check;
    script.onerror = () => finish(new Error("Ad SDK failed"));
    document.head.append(script);
    check();
  });
}
function loadAds() {
  if (typeof window["show_"+data.ads.block] === "function") return Promise.resolve();
  if (!adLoadPromise) {
    adLoadPromise = loadAdAttempt().catch(async () => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return loadAdAttempt();
    }).finally(() => { adLoadPromise = null; });
  }
  return adLoadPromise;
}

function drawAds() {
  const a = data && data.ads;
  if (!a) return;
  const ready = !!a.block && a.left > 0;
  $("adText").textContent = !a.block ? T().adSoon : "+" + a.reward + T().points + " | " + (a.limit - a.left) + "/" + a.limit;
  $("adBtn").textContent = !a.block ? T().soon : adBusy ? "..." : a.left > 0 ? T().watch : "✓";
  $("adBtn").disabled = !ready || adBusy;
  $("adBtn").closest(".ads").classList.toggle("adsDone", !!a.block && a.left === 0);
}

async function watchAd() {
  if (adBusy || !data || !data.ads.block || data.ads.left <= 0) return;
  adBusy = true;
  drawAds();
  let stage = "SDK load";
  try {
    await loadAds();
    stage = "Start API";
    await call("adStart");
    if (failed) throw new Error("Ad start failed");
    if (ac) ac.suspend();
    stage = "Monetag show";
    await window["show_"+data.ads.block]();
    stage = "Reward API";
    const before = data.ads.left;
    await call("adDone");
    if (failed) throw new Error("Ad reward failed");
    if (data.ads.left >= before) throw new Error("Reward not credited (server eligibility or timing)");
  } catch (e) {
    toast(T().adFail);
    if (data && data.ads && data.ads.debug) {
      const raw = typeof e === "string" ? e : e && (e.message || e.code || e.name);
      const detail = String(raw || "No error details returned").replace(/https?:\\/\\/[^\\s]+/g, "[URL]").slice(0, 220);
      window.alert("Monetag diagnostic: " + stage + "\\n" + detail);
    }
  } finally {
    if (ac && !muted) ac.resume();
    adBusy = false;
    drawAds();
  }
}
$("adBtn").onclick = watchAd;

function turnWheel(spin) {
  // المؤشر الفوق: ندورو حتى توقف خانة الجائزة تحتو
  $("wheelWinLabel").textContent = "";
  $("wheel").parentElement.classList.remove("wheelWon");
  angle = Math.ceil(angle / 360) * 360 + 360 * 5 + (360 - (spin.index * 45 + 22.5));
  $("wheel").style.transform = "rotate(" + angle + "deg)";
  return new Promise((done) => setTimeout(() => {
    $("wheel").parentElement.classList.add("wheelWon");
    $("wheelWinLabel").textContent = T().won + spin.prize + T().points;
    done();
  }, still ? 0 : 4100));
}

const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let shown = null, counting = 0, displayed = 0;
// العداد يطلع بالتدريج، وإذا زادو النقاط يطيرو عملات للعداد
function showPoints(value) {
  const previous = shown;
  if (previous === value) return;
  const from = displayed;
  shown = value;
  cancelAnimationFrame(counting);
  if (previous === null || value <= previous || still) {
    displayed = value;
    $("points").textContent = value;
    return;
  }
  buzz("success");
  rewardSound(0.75);
  if (typeof $("points").animate === "function") fly(value - previous);
  const began = performance.now();
  const step = (now) => {
    const k = Math.min(1, Math.max(0, (now - began - 250) / 850));
    displayed = Math.round(from + (value - from) * (1 - Math.pow(1 - k, 3)));
    $("points").textContent = displayed;
    if (k < 1) counting = requestAnimationFrame(step);
  };
  counting = requestAnimationFrame(step);
}

function fly(gain) {
  const goal = $("points").getBoundingClientRect();
  const x = innerWidth / 2, y = innerHeight * 0.62;
  for (let i = 0; i < 9; i++) {
    const coin = el("i", "coin");
    coin.style.left = x + "px";
    coin.style.top = y + "px";
    document.body.append(coin);
    const spread = "translate(" + (i - 4) * 26 + "px," + (i % 3 - 2) * 30 + "px)";
    const end = "translate(" + (goal.left + goal.width / 2 - x) + "px," + (goal.top + goal.height / 2 - y) + "px) scale(.5)";
    coin.animate([{ transform: "scale(.3)", opacity: 0 }, { transform: spread, opacity: 1, offset: 0.35 }, { transform: end, opacity: 0.8 }],
      { duration: 800, delay: i * 40, easing: "ease-in-out", fill: "backwards" }).onfinish = () => coin.remove();
  }
  const tag = el("b", "gain", "+" + gain);
  document.body.append(tag);
  setTimeout(() => tag.remove(), 1300);
  $("points").parentElement.animate([{ transform: "scale(1)", filter: "brightness(1)" }, { transform: "scale(1.12)", filter: "brightness(1.4)" }, { transform: "scale(1)", filter: "brightness(1)" }], { duration: 600, delay: 450, easing: "ease-out" });
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b && !b.disabled) buzz("tap");
}, true);

let apiQueue=Promise.resolve();
function call(action){const next=apiQueue.then(()=>performCall(action));apiQueue=next.catch(()=>{});return next;}
function maintenanceText(){return ({en:"Maintenance in progress",ar:"الصيانة جارية",ru:"Технические работы"})[lang];}
async function performCall(action) {
  busy = true; failed = false; draw();
  try {
    const r = await fetch("/api", { method: "POST", body: JSON.stringify({ initData: app.initData, action }) });
    if (r.status === 503 || r.status === 429) { busy=false; failed=true; draw(); toast(r.status===503?maintenanceText():({en:"Too many requests. Try again shortly.",ar:"طلبات كثيرة، حاول بعد قليل",ru:"Слишком много запросов. Повторите позже."})[lang]); if(data)render(data); return; }
    if (!r.ok) throw 0;
    const d = await r.json();
    if (d.spin) await turnWheel(d.spin);
    const previousPoints = data ? Number(data.points) : null;
    render(d);
    if (previousPoints !== null && Number(d.points) > previousPoints && document.body.dataset.page !== "profile" && $("home").classList.contains("on")) wolfFx("wolfReward");
    if (d.spin) { toast(T().won + d.spin.prize + T().points); if (still) rewardSound(0); }
    else if (d.levelUp) toast(T().levelUp + d.levelUp.level + "  +" + d.levelUp.reward);
    else if (d.notice) toast(T()[d.notice]);
    busy = false; draw();
  } catch (e) {
    busy = false; draw();
    failed = true;
    $("status").textContent = T().error;
    buzz("error");
  }
}

// صورة اللاعب، وإذا ما عندوش (ولا ما تحملتش) نبينو أول حرف من اسمو
function avatar(u) {
  const box = el("span", "pic", Array.from(u.name || "?")[0].toUpperCase());
  if (u.photo) {
    const img = el("img");
    img.alt = "";
    img.referrerPolicy = "no-referrer";
    img.onerror = () => img.remove();
    img.src = u.photo;
    box.append(img);
  }
  return box;
}

function render(d) {
  data = d;
  if (d.maintenance) $("communityMaintenance").textContent = maintenanceText() + " · " + d.maintenance;
  else $("communityMaintenance").textContent = "";
  $("name").textContent = d.name;
  if ($("initial").textContent === "🐺" && d.name) $("initial").textContent = Array.from(d.name)[0];
  showPoints(d.points);
  $("swapWB").textContent = d.points;
  $("profileName").textContent = d.name;
  $("profileInitial").textContent = d.name ? Array.from(d.name)[0] : "🐺";
  $("profileLevel").textContent = T().level + d.level;
  $("profileWB").textContent = d.points;
  $("profileProgress").style.width = (d.to ? Math.max(0, Math.min(100, (d.points-d.from)*100/(d.to-d.from))) : 100) + "%";
  $("profileProgressText").textContent = d.to ? d.points + " / " + d.to : T().maxed;
  $("step").previousElementSibling.hidden = !d.to;
  $("level").textContent = T().level + d.level;
  $("step").textContent = d.to ? d.points + " / " + d.to : T().maxed;
  $("fill").style.width = (d.to ? Math.max(0, Math.min(100, (d.points - d.from) * 100 / (d.to - d.from))) : 100) + "%";
  $("prize").textContent = d.to ? "+" + d.nextReward : "✓";
  mining = d.started > 0;
  end = Date.now() + d.left * 1000;
  link = d.link;
  $("link").textContent = link;
  $("count").textContent = d.invited.success;
  $("allCount").textContent = d.invited.total;

  $("streakText").textContent = T().streak + d.daily.done;
  $("week").replaceChildren(...d.daily.rewards.map((p, i) => {
    const state = i < d.daily.done ? " done" : i === d.daily.done && !d.daily.claimed ? " next" : "";
    const cell = el("div", "day" + state);
    cell.append(el("small", "", T().day + (i + 1)), el("b", "", i < d.daily.done ? "✓" : "+" + p));
    return cell;
  }));
  $("checkBtn").textContent = d.daily.claimed ? T().checkDone : T().checkBtn;
  $("checkBtn").disabled = d.daily.claimed;
  if (!$("wheel").children.length) {
    $("wheel").append(...d.wheel.prizes.map((p, i) => {
      const slice = el("span", "", p);
      slice.style.transform = "rotate(" + (i * 45 + 22.5) + "deg)";
      return slice;
    }));
  }
  $("spinBtn").textContent = d.wheel.ready ? T().spinBtn : T().checkDone;
  $("spinBtn").disabled = !d.wheel.ready;
  $("dot").hidden = d.daily.claimed && !d.wheel.ready;
  drawAds();

  const labels = ({en:["Daily tasks","Permanent tasks","Ready to claim","Completed","In progress","Join to verify"],ar:["المهام اليومية","المهام الدائمة","جاهزة للاستلام","مكتملة","قيد الإنجاز","انضم للتحقق"],ru:["Ежедневные задания","Постоянные задания","Можно забрать","Выполнено","В процессе","Вступите для проверки"]})[lang];
  const taskRow = (t) => {
    const ready = !t.done && t.have >= t.goal && !t.url;
    const row = el("div", "card row " + (t.done ? "taskDone" : ready ? "taskReady" : ""));
    const icon = el("i", "taskIcon");
    icon.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + (ICONS[t.id] || ICONS.group) + '"/></svg>';
    const info = el("div", "grow");
    info.append(el("div", "", T().task[t.id]), el("small", "", "+" + t.reward + T().points + (t.goal > 1 ? " | " + t.have + "/" + t.goal : "")));
    const b = el("button", "", t.done ? "✓" : T().claim);
    b.disabled = t.done || t.have < t.goal;
    b.onclick = () => { b.disabled = true; call(t.id); };
    const actions = el("div", "actions");
    if (t.url && !t.done) {
      const j = el("button", "join", T().join);
      j.onclick = () => app.openTelegramLink(t.url);
      actions.append(j);
    }
    actions.append(b);
    if (t.goal > 1) {
      const track = el("div", "mini"), part = el("i", "");
      part.style.width = Math.max(0, Math.min(100, t.have * 100 / t.goal)) + "%";
      track.append(part);
      info.append(track);
    }
    info.append(el("div", "taskState", labels[t.done ? 3 : ready ? 2 : t.url ? 5 : 4]));
    row.append(icon, info, actions);
    return row;
  };
  const dailyTasks = d.tasks.filter(t => t.id === "adBonus");
  const permanentTasks = d.tasks.filter(t => t.id !== "adBonus");
  $("dailyTaskHeading").textContent = labels[0];
  $("taskList").replaceChildren(...dailyTasks.map(taskRow), el("h4", "taskSection", labels[1]), ...permanentTasks.map(taskRow));

  if (d.top) {
    seasonEnd = Date.now() + d.season.left * 1000;
    tick();
    $("rank").textContent = T().rank + d.rank;
    $("myScore").textContent = d.season.score;
    $("podium").replaceChildren(...d.top.slice(0, 3).map((u, i) => {
      const spot = el("div", "spot " + ["first", "second", "third"][i]);
      const face = el("div", "face");
      const crown = el("span", "rankCrown");
      crown.innerHTML = '<svg viewBox="0 0 36 24" aria-hidden="true"><path d="M2 4 10 12 18 1 26 12 34 4 30 20H6Z M6 22H30V24H6Z"/></svg>';
      face.append(crown, avatar(u), el("span", "medal", i + 1));
      const step = el("div", "step");
      step.append(el("b", "", u.score), el("small", "prize", "+" + d.season.prizes[i]));
      spot.append(face, el("span", "who-name", u.name), step);
      return spot;
    }));
    $("topList").replaceChildren(...d.top.slice(3).map((u, i) => {
      const line = el("div", "line");
      const prize = d.season.prizes[i + 3];
      line.append(el("span", "no", i + 4), avatar(u), el("span", "grow", u.name), el("small", "", prize ? "+" + prize : ""), el("b", "", u.score));
      return line;
    }));
    $("winners").hidden = !d.season.winners.length;
    $("winners").textContent = T().winnersTitle + d.season.winners.join(" · ");
  }
}

let seasonEnd = 0;
function tick() {
  if (!seasonEnd) return;
  const left = Math.max(0, Math.floor((seasonEnd - Date.now()) / 1000));
  const two = (n) => String(n).padStart(2, "0");
  $("timer").firstElementChild.textContent = Math.floor(left / 86400) + T().dayUnit + two(Math.floor(left / 3600) % 24) + ":" + two(Math.floor(left / 60) % 60) + ":" + two(left % 60);
}
setInterval(tick, 1000);

function draw() {
  const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
  const t = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60]
    .map((n) => String(n).padStart(2, "0")).join(":");
  $("btn").disabled = busy || (mining && left > 0);
  $("home").classList.toggle("ripe", mining && left === 0);
  $("home").classList.toggle("working", mining && left > 0);
  const done = mining ? Math.max(0, Math.min(100, 100 - left * 100 / ${WAIT})) : 0;
  $("miningDial").style.setProperty("--progress", done + "%");
  $("cycle").style.width = done + "%";
  $("digPct").textContent = mining ? Math.floor(done) + "%" : "";
  $("btn").textContent = !mining ? T().start : left > 0 ? t : T().collect;
  if (!failed) $("status").textContent = !mining ? T().ready : left > 0 ? T().digging : T().finished;
}

function openPage(page) {
  document.querySelectorAll(".page, nav button").forEach((e) => e.classList.remove("on"));
  const tab = document.querySelector('nav button[data-page="' + page + '"]');
  document.querySelectorAll("nav button").forEach(b => b.removeAttribute("aria-current"));
  if (tab) { tab.classList.add("on"); tab.setAttribute("aria-current", "page"); }
  $(page).classList.add("on");
  document.body.dataset.page = page;
  if (page === "profile") { loadPrice(); loadBalance(); }
  call(page === "top" ? "top" : undefined);
}
document.querySelectorAll("nav button").forEach((b) => { b.onclick = () => { if (document.body.dataset.page !== b.dataset.page) { buzz("light"); openPage(b.dataset.page); } }; });
$("profileEntry").onclick = () => openPage("profile");
$("profileEntry").onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPage("profile"); } };
$("profileBack").onclick = () => openPage("home");
$("headerGram").onclick = () => { openPage("profile"); document.querySelector('[data-profile-tab="wallet"]').click(); };
setInterval(() => { if (raw && !document.hidden) loadBalance(); }, 60000);
document.querySelectorAll("[data-profile-tab]").forEach(b => { b.onclick = () => { const key = b.dataset.profileTab; document.querySelectorAll("[data-profile-tab]").forEach(t => t.classList.toggle("selected", t === b)); ["wallet","swap","withdraw"].forEach(k => { $("profile" + k[0].toUpperCase() + k.slice(1) + "Panel").hidden = k !== key; }); if (key === "wallet") { loadPrice(); loadBalance(); } }; });
async function copyLink() {
  if (!link) return;
  let ok = true;
  try {
    await navigator.clipboard.writeText(link);
  } catch (e) {
    // للتيليفونات القديمة
    const box = document.createElement("textarea");
    box.value = link;
    box.style.cssText = "position:fixed;opacity:0;user-select:text;-webkit-user-select:text";
    document.body.append(box);
    box.select();
    ok = document.execCommand("copy");
    box.remove();
  }
  buzz(ok ? "success" : "error");
  toast(ok ? T().copied : T().copyFailed);
}
$("copy").onclick = copyLink;
$("swapConnect").onclick = () => $("wallet").click();
$("unlink").onclick = () => $("wallet").click();
$("refresh").onclick = () => { loadPrice(true); loadBalance(true); };
$("share").onclick = () => {
  if (link) app.openTelegramLink("https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent(T().shareText));
};
$("btn").onclick = () => call("mine");
$("checkBtn").onclick = () => { $("checkBtn").disabled = true; call("daily"); };
$("spinBtn").onclick = () => { $("spinBtn").disabled = true; call("spin"); };
$("lang").onclick = () => { $("langMenu").hidden = !$("langMenu").hidden; };
document.querySelectorAll("#langMenu button").forEach((b) => {
  b.onclick = () => {
    lang = b.dataset.lang;
    save("lang3", lang);
    $("langMenu").hidden = true;
    applyLang();
  };
});
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("#langMenu, #lang")) $("langMenu").hidden = true;
});
$("mute").onclick = () => {
  muted = !muted;
  save("muted", muted ? "1" : "0");
  $("mute").classList.toggle("off", muted);
  if (muted) { if (ac) ac.suspend(); }
  else startAudio();
};
$("mute").classList.toggle("off", muted);
// صورة تلقرام (إذا ما كانتش يبان أول حرف من الاسم)
const photo = app.initDataUnsafe && app.initDataUnsafe.user && app.initDataUnsafe.user.photo_url;
if (photo) {
  $("photo").onload = () => { $("photo").hidden = false; };
  $("photo").src = photo;
  $("profilePhoto").onload = () => { $("profilePhoto").hidden = false; };
  $("profilePhoto").src = photo;
}
applyLang();
if (app.disableVerticalSwipes) app.disableVerticalSwipes();
if (app.setHeaderColor) app.setHeaderColor("#050606");

// شاشة التحميل: تكمل كي توصل بيانات اللاعب
{const wolf=new Image();wolf.alt="Wolf Boss";wolf.src="data:image/webp;base64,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";wolf.style.cssText="display:block;width:100%;height:100%;object-fit:cover";$("art").append(wolf);document.documentElement.style.setProperty("--wolf","url("+wolf.src+")");}
// في الرئيسية الرسم يعمر العرض كامل، من الفوق باش الأذنين دايما يبانو
document.querySelector("#home .scene").style.cssText="object-fit:cover;object-position:50% 0";
const wolfArt = document.querySelector("#home .scene");
let wolfEvent = -100, wolfTapAt = -100, wolfTime = 0;
function wolfFx(kind){if(kind==="wolfReward")wolfEvent=wolfTime;else wolfTapAt=wolfTime;}
wolfArt.setAttribute("role","button");wolfArt.tabIndex=0;
wolfArt.onclick=()=>{wolfFx("wolfTap");buzz("tap");};
wolfArt.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();wolfArt.click();}};
let wolfPreference="auto";try{wolfPreference=localStorage.getItem("wbWolfMotion")||"auto";}catch(e){}
const wolfMotionEnabled=wolfPreference==="on"||(wolfPreference!=="off"&&!still);
const wolfMotionButton=document.getElementById("wolfMotionSetting");
wolfMotionButton.value=wolfPreference;
wolfMotionButton.onchange=()=>{try{localStorage.setItem("wbWolfMotion",wolfMotionButton.value);location.reload();}catch(e){wolfMotionButton.value=wolfPreference;alert("Motion preference could not be saved.");}};
if(wolfPreference==="on")wolfArt.classList.add("wolfMotionOverride");
function initWolfMesh(){
 if(!wolfMotionEnabled)return;
 const canvas=document.createElement("canvas");
 canvas.setAttribute("aria-hidden","true");
 canvas.style.cssText="position:absolute;pointer-events:none;opacity:0;z-index:1";
 const parent=wolfArt.parentElement;
 if(getComputedStyle(parent).position==="static")parent.style.position="relative";
 parent.append(canvas);
 const fallback=()=>{canvas.style.opacity="0";wolfArt.classList.add("wolfFallback");};
 try{
 const g=canvas.getContext("webgl",{alpha:false,antialias:false});if(!g){fallback();return;}
 const shader=(type,src)=>{const s=g.createShader(type);g.shaderSource(s,src);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));return s;};
 const p=g.createProgram();
 g.attachShader(p,shader(g.VERTEX_SHADER,"attribute vec2 uv;varying mediump vec2 v;uniform vec2 look;uniform mediump float time;void main(){v=uv;vec2 q=uv;float head=exp(-pow(abs((uv.x-.5)/.30),4.)-pow(abs((uv.y-.38)/.29),4.));float body=exp(-pow(abs((uv.x-.5)/.43),4.)-pow(abs((uv.y-.77)/.25),4.));float edge=sin(uv.x*3.14159)*sin(uv.y*3.14159);float neck=exp(-pow(abs((uv.y-.53)/.22),4.));q.x+=edge*(head*look.x*.065+neck*look.x*(uv.y-.48)*.018);q.y+=edge*(head*look.y*.045+body*sin(time*1.35)*.012+head*look.x*(uv.x-.5)*.018);gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}"));
 g.attachShader(p,shader(g.FRAGMENT_SHADER,"precision mediump float;varying mediump vec2 v;uniform sampler2D tex;uniform mediump float time;uniform float glow;uniform vec2 crop;void main(){vec4 col=texture2D(tex,vec2((v.x-.5)*crop.x+.5,v.y*crop.y));float wave=exp(-pow(abs((v.x-fract(time/8.)*1.4+.2)*35.),2.));float mask=exp(-pow(abs((v.y-.35)/.065),4.)-pow(abs((v.x-.5)/.26),4.));float gold=max(0.,col.r-col.b);col.rgb+=vec3(1.,.72,.28)*(wave*mask*gold*.18+glow*gold*.24);gl_FragColor=col;}"));
 g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));g.useProgram(p);
 const a=[];for(let y=0;y<48;y++)for(let x=0;x<48;x++){let l=x/48,r=(x+1)/48,t=y/48,b=(y+1)/48;a.push(l,t,r,t,l,b,r,t,r,b,l,b);}
 const buf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(a),g.STATIC_DRAW);const loc=g.getAttribLocation(p,"uv");g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,2,g.FLOAT,false,0,0);
 const tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);
 const u=g.getUniformLocation(p,"look"),v=g.getUniformLocation(p,"time"),glow=g.getUniformLocation(p,"glow"),crop=g.getUniformLocation(p,"crop");
 let last=0,x=0,y=0,lost=false,wasMining=false,mineAt=-100;
 canvas.addEventListener("webglcontextlost",()=>{lost=true;fallback();});
 let raf=0,loaded=false;
 const requestNext=()=>{if(loaded&&!lost&&!raf&&!document.hidden&&$("home").classList.contains("on"))raf=requestAnimationFrame(frame);};
 const resume=()=>{if(document.hidden||!$("home").classList.contains("on")){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}else requestNext();};
 new MutationObserver(resume).observe($("home"),{attributes:true,attributeFilter:["class"]});document.addEventListener("visibilitychange",resume);
 function frame(ms){
 raf=0;if(lost||document.hidden||!$("home").classList.contains("on"))return;requestNext();
 if(ms-last<32)return;
 const dt=last?Math.min(.05,(ms-last)/1000):.032;last=ms;wolfTime+=dt;
 const w=wolfArt.clientWidth,h=wolfArt.clientHeight;if(!w||!h)return;
 const rect=wolfArt.getBoundingClientRect(),pr=parent.getBoundingClientRect();canvas.style.left=(rect.left-pr.left-parent.clientLeft+parent.scrollLeft)+"px";canvas.style.top=(rect.top-pr.top-parent.clientTop+parent.scrollTop)+"px";canvas.style.width=w+"px";canvas.style.height=h+"px";
 const cw=Math.min(720,Math.round(w*1.5)),ch=Math.round(cw*h/w);if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
 const ratio=wolfArt.naturalWidth/wolfArt.naturalHeight,view=w/h;g.uniform2f(crop,Math.min(1,view/ratio),Math.min(1,ratio/view));
 const t=wolfTime,phase=t%19,glance=phase<4?Math.sin(phase*Math.PI/4):phase>8&&phase<12?-Math.sin((phase-8)*Math.PI/4)*.7:0;
 const age=t-wolfTapAt,nod=age>=0&&age<1.2?Math.sin(age*Math.PI/1.2):0;
 const miningNow=$("home").classList.contains("working");if(miningNow&&!wasMining)mineAt=t;wasMining=miningNow;
 const pulse=e=>e>=0&&e<2?Math.sin(e*Math.PI/2):0;
 const reward=pulse(t-wolfEvent),mine=pulse(t-mineAt);
 const ax=glance*.48,ay=Math.sin(t*.7)*.06+nod*.5+(miningNow?mine*.35:0)-reward*.65;
 x+=(ax-x)*(1-Math.exp(-dt*3.5));y+=(ay-y)*(1-Math.exp(-dt*3.5));
 g.viewport(0,0,cw,ch);g.uniform2f(u,x,y);g.uniform1f(v,t);g.uniform1f(glow,(miningNow?.14+.1*Math.sin(t*1.8):0)+reward*.8);g.drawArrays(g.TRIANGLES,0,a.length/2);
 if(g.getError()===g.NO_ERROR){canvas.style.opacity="1";wolfArt.classList.remove("wolfFallback");}else fallback();
 }
 const load=()=>{try{g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,wolfArt);loaded=true;requestNext();}catch(e){fallback();}};
 if(wolfArt.complete&&wolfArt.naturalWidth)load();else wolfArt.addEventListener("load",load,{once:true});
 }catch(e){fallback();}
}
initWolfMesh();

// النسخة اللي في الدائرة تعمرها كامل (بلا حواف كحلة)، الرسم نفسو ما يتبدلش
const SPLASH_MS = 3000;
const opened = Date.now();
let arrived = false;
const loading = setInterval(() => {
  const passed = Date.now() - opened;
  const loaded = Math.min(arrived ? 100 : 95, Math.floor(passed * 100 / SPLASH_MS));
  $("loadFill").style.width = loaded + "%";
  $("percent").textContent = loaded + "%";
  // ندخلو بعد 3 ثواني (وإذا الشبكة ثقيلة ما نستناوش أكثر من 8)
  if (loaded === 100 || passed > 8000) {
    clearInterval(loading);
    $("splash").classList.add("hide");
    setTimeout(() => $("splash").remove(), 700);
  }
}, 50);
call().finally(() => { arrived = true; });
$("wallet").onclick = walletClick;
loadWallet();
setInterval(() => { if (!busy) draw(); }, 1000);

window.openGoldRush=function(){
 if(document.getElementById('goldOverlay'))return;
 const overlay=document.createElement('div');overlay.id='goldOverlay';overlay.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#050608;display:flex;flex-direction:column;height:100dvh;max-height:100%;overflow:hidden;';
 const close=document.createElement('button');close.textContent='‹ THE GAME';close.style.cssText='flex:none;padding:8px 12px;background:#111;color:#e9c77a;border:0;text-align:left;font-weight:bold';
 const frame=document.createElement('iframe');frame.title='Gold Rush';frame.style.cssText='flex:1;min-height:0;width:100%;border:0;display:block';frame.src='/gold-rush';
 const previous=document.body.style.overflow;document.body.style.overflow='hidden';
 let reward=false;const listener=e=>{if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==='goldRushReward')reward=true};
 window.addEventListener('message',listener);close.onclick=()=>{window.removeEventListener('message',listener);overlay.remove();document.body.style.overflow=previous;if(reward)location.reload()};
 overlay.append(close,frame);document.body.append(overlay);
};
</script>
</body>
</html>`;
