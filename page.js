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
<style>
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
  <svg class="scene" viewBox="0 0 300 340" role="img" aria-label="ذئب بكوستيم أسود ونظارات سوداء">
    <defs>
      <linearGradient id="shirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f1ea"/><stop offset=".45" stop-color="#b9bfcc"/><stop offset="1" stop-color="#3a4050"/></linearGradient><linearGradient id="silk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c92a39"/><stop offset=".5" stop-color="#7d0f1b"/><stop offset="1" stop-color="#2a0408"/></linearGradient><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef2fa"/><stop offset=".4" stop-color="#6b7283"/><stop offset=".7" stop-color="#c9a35a"/><stop offset="1" stop-color="#3a3f4b"/></linearGradient><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c2"/><stop offset=".5" stop-color="#d9b45a"/><stop offset="1" stop-color="#7a5b1c"/></linearGradient><radialGradient id="moon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c9d6ee" stop-opacity=".3"/><stop offset=".6" stop-color="#6f86ad" stop-opacity=".12"/><stop offset="1" stop-color="#6f86ad" stop-opacity="0"/></radialGradient><clipPath id="frame"><rect width="300" height="340" rx="18"/></clipPath>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030407"/><stop offset=".6" stop-color="#0d1420"/><stop offset="1" stop-color="#05070b"/></linearGradient>
      <radialGradient id="cold" cx=".08" cy=".35" r=".6"><stop offset="0" stop-color="#2d5078" stop-opacity=".75"/><stop offset="1" stop-color="#2d5078" stop-opacity="0"/></radialGradient>
      <radialGradient id="hot" cx=".95" cy=".5" r=".6"><stop offset="0" stop-color="#7d141d" stop-opacity=".8"/><stop offset="1" stop-color="#7d141d" stop-opacity="0"/></radialGradient>
      <linearGradient id="furDark" gradientUnits="userSpaceOnUse" x1="60" y1="40" x2="170" y2="230"><stop offset="0" stop-color="#4b5364"/><stop offset=".5" stop-color="#1d212a"/><stop offset="1" stop-color="#0b0d12"/></linearGradient>
      <linearGradient id="muzzle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232832"/><stop offset=".55" stop-color="#6b7281"/><stop offset="1" stop-color="#2b303b"/></linearGradient>
      <linearGradient id="lens" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b2230"/><stop offset=".45" stop-color="#000"/><stop offset="1" stop-color="#150507"/></linearGradient>
      <linearGradient id="suit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151820"/><stop offset="1" stop-color="#020203"/></linearGradient>
      <linearGradient id="lapel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2f3b"/><stop offset=".5" stop-color="#07080b"/><stop offset="1" stop-color="#171a22"/></linearGradient>
      <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></linearGradient>
    </defs>
    <g clip-path="url(#frame)">
      <rect width="300" height="340" fill="url(#sky)"/>
      <path d="M0 340V170H26V132H50V196H66V150H92V210H210V158H232V118H256V176H274V142H300V340Z" fill="#070a10"/>
      <path d="M9 190h4v7h-4zM34 146h4v7h-4zM34 168h4v7h-4zM74 166h4v7h-4zM216 178h4v7h-4zM240 136h4v7h-4zM240 160h4v7h-4zM284 158h4v7h-4zM284 196h4v7h-4z" fill="#a8803a" opacity=".55"/>
      <rect width="300" height="340" fill="url(#cold)"/><rect width="300" height="340" fill="url(#hot)"/>
      <path d="M0 0l-6 20M47 83l-6 20M94 166l-6 20M141 249l-6 20M188 32l-6 20M235 115l-6 20M282 198l-6 20M29 281l-6 20M76 64l-6 20M123 147l-6 20M170 230l-6 20M217 13l-6 20M264 96l-6 20M11 179l-6 20M58 262l-6 20M105 45l-6 20M152 128l-6 20M199 211l-6 20M246 294l-6 20M293 77l-6 20M40 160l-6 20M87 243l-6 20M134 26l-6 20M181 109l-6 20M228 192l-6 20M275 275l-6 20M22 58l-6 20M69 141l-6 20M116 224l-6 20M163 7l-6 20M210 90l-6 20M257 173l-6 20M4 256l-6 20M51 39l-6 20M98 122l-6 20M145 205l-6 20M192 288l-6 20M239 71l-6 20" stroke="#9fb6d6" stroke-width=".7" opacity=".16"/>
      <circle cx="150" cy="118" r="132" fill="url(#moon)"/>
      <g class="breathe"><path d="M116 200L150 340L184 200Z" fill="url(#shirt)"/><path d="M0 340V300Q8 258 58 240L112 214L150 340Z" fill="url(#suit)"/><path d="M22 340Q26 296 52 262M58 248L104 230" fill="none" stroke="#2b303d" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M112 212L150 330L120 292L96 262L108 254L90 240Z" fill="url(#lapel)"/><path d="M90 240L108 254L96 262L120 292L150 330" fill="none" stroke="#4a5265" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M110 220L141 322" fill="none" stroke="#ffffff" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".18"/><g transform="translate(300 0) scale(-1 1)"><path d="M0 340V300Q8 258 58 240L112 214L150 340Z" fill="url(#suit)"/><path d="M22 340Q26 296 52 262M58 248L104 230" fill="none" stroke="#2b303d" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M112 212L150 330L120 292L96 262L108 254L90 240Z" fill="url(#lapel)"/><path d="M90 240L108 254L96 262L120 292L150 330" fill="none" stroke="#4a5265" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M110 220L141 322" fill="none" stroke="#ffffff" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".18"/></g><path d="M114 204L150 236L131 266L106 220Z" fill="url(#shirt)"/><path d="M150 236L131 266L106 220" fill="none" stroke="#ffffff" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/><g transform="translate(300 0) scale(-1 1)"><path d="M114 204L150 236L131 266L106 220Z" fill="url(#shirt)"/><path d="M150 236L131 266L106 220" fill="none" stroke="#ffffff" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/></g><path d="M139 233L161 233L156 251L144 251Z" fill="url(#silk)" stroke="#2a0408" stroke-width=".8"/><path d="M144 251L156 251L167 316L150 340L133 316Z" fill="url(#silk)" stroke="#2a0408" stroke-width=".8"/><path d="M147 253L141 314" fill="none" stroke="#ff8d96" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/><path d="M143 238L157 238" fill="none" stroke="#ff8d96" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" opacity=".4"/><path d="M137 287L163 281V286L137 292Z" fill="url(#metal)"/><circle cx="101" cy="285" r="8" fill="#07080b" stroke="url(#gold)" stroke-width="1.6"/><path d="M96 288V281L99 284L101 280L103 284L106 281V288Z" fill="url(#gold)"/><path d="M205 272L214 257L219 265L227 255L229 266L238 260L235 276Z" fill="url(#silk)"/><path d="M214 257L219 265L227 255L229 266L238 260" fill="none" stroke="#ff8d96" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/><path d="M203 275L237 276" fill="none" stroke="#4a5265" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M90 112L66 18L92 38L128 74Z" fill="url(#furDark)"/><path d="M90 92L76 42L110 76Z" fill="#07080b"/><path d="M90 86L80 52L88 66L90 58L97 72L101 68L106 78Z" fill="#3b4252"/><path d="M150 58L118 64L90 90L82 130L62 156L80 156L56 184L84 180L72 208L100 198L102 220L124 214L150 238Z" fill="url(#furDark)"/><path d="M150 62L126 78L112 112L132 122L150 116Z" fill="#2a2f3a"/><path d="M150 62L138 80L142 108L150 114Z" fill="#3a4150"/><path d="M118 66L94 90L88 116L112 112L126 78Z" fill="#171b23"/><path d="M126 78L112 112L96 112L104 92Z" fill="#313846"/><path d="M92 118L72 154L96 148L68 180L102 170L94 196L124 188L132 160L112 138Z" fill="#353b48"/><path d="M96 148L82 168L104 162L94 184L118 178L126 162L112 146Z" fill="#434a59"/><path d="M102 170L124 188L132 160L120 156Z" fill="#262b35"/><path d="M86 178L96 196L116 194L104 212L130 206L150 228V200L120 176Z" fill="#4a505e" opacity=".65"/><path d="M102 220L124 214L150 238L128 206Z" fill="#11141a"/><path d="M70 176L92 164M76 204L96 188M104 216L112 200M90 104L106 90M132 74L146 66" fill="none" stroke="#8c96ab" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/><path d="M150 126L136 132L130 164L110 188L122 210L150 222Z" fill="url(#muzzle)"/><path d="M150 128L143 134L141 176L150 182Z" fill="#7d8596" opacity=".55"/><path d="M130 164L110 188L122 210L128 188L140 176Z" fill="#2f3542" opacity=".7"/><path d="M88 116L147 136L146 143L94 134Z" fill="#05060a"/><path d="M96 112L128 114L146 132Z" fill="#444b5a"/><path d="M97 112L145 131" fill="none" stroke="#8c96ab" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><g fill="#05060a" opacity=".8"><circle cx="129" cy="197" r="1.1"/><circle cx="123" cy="201" r="1.1"/><circle cx="132" cy="203" r="1.1"/></g><g transform="translate(300 0) scale(-1 1)"><path d="M90 112L66 18L92 38L128 74Z" fill="url(#furDark)"/><path d="M90 92L76 42L110 76Z" fill="#07080b"/><path d="M90 86L80 52L88 66L90 58L97 72L101 68L106 78Z" fill="#3b4252"/><path d="M150 58L118 64L90 90L82 130L62 156L80 156L56 184L84 180L72 208L100 198L102 220L124 214L150 238Z" fill="url(#furDark)"/><path d="M150 62L126 78L112 112L132 122L150 116Z" fill="#2a2f3a"/><path d="M150 62L138 80L142 108L150 114Z" fill="#3a4150"/><path d="M118 66L94 90L88 116L112 112L126 78Z" fill="#171b23"/><path d="M126 78L112 112L96 112L104 92Z" fill="#313846"/><path d="M92 118L72 154L96 148L68 180L102 170L94 196L124 188L132 160L112 138Z" fill="#353b48"/><path d="M96 148L82 168L104 162L94 184L118 178L126 162L112 146Z" fill="#434a59"/><path d="M102 170L124 188L132 160L120 156Z" fill="#262b35"/><path d="M86 178L96 196L116 194L104 212L130 206L150 228V200L120 176Z" fill="#4a505e" opacity=".65"/><path d="M102 220L124 214L150 238L128 206Z" fill="#11141a"/><path d="M70 176L92 164M76 204L96 188M104 216L112 200M90 104L106 90M132 74L146 66" fill="none" stroke="#8c96ab" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/><path d="M150 126L136 132L130 164L110 188L122 210L150 222Z" fill="url(#muzzle)"/><path d="M150 128L143 134L141 176L150 182Z" fill="#7d8596" opacity=".55"/><path d="M130 164L110 188L122 210L128 188L140 176Z" fill="#2f3542" opacity=".7"/><path d="M88 116L147 136L146 143L94 134Z" fill="#05060a"/><path d="M96 112L128 114L146 132Z" fill="#444b5a"/><path d="M97 112L145 131" fill="none" stroke="#8c96ab" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><g fill="#05060a" opacity=".8"><circle cx="129" cy="197" r="1.1"/><circle cx="123" cy="201" r="1.1"/><circle cx="132" cy="203" r="1.1"/></g></g><path d="M137 189Q141 183 150 183Q159 183 163 189Q161 200 150 207Q139 200 137 189Z" fill="#030304" stroke="#394050" stroke-width=".8"/><ellipse cx="145" cy="188" rx="5.5" ry="2" fill="#c8d6ee" opacity=".55"/><path d="M141 195Q146 193 146 198Q142 199 141 195ZM159 195Q154 193 154 198Q158 199 159 195Z" fill="#000"/><path d="M150 207V214M124 218L136 214L150 215L168 213L181 204" fill="none" stroke="#020203" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M167 214L171 222L174 212Z" fill="#e9edf5"/><path d="M138 224Q150 229 163 223" fill="none" stroke="#7b8496" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity=".4"/><path d="M91 133L145 141L140 159Q132 172 115 169Q98 165 93 149Z" fill="url(#lens)" stroke="url(#metal)" stroke-width="2.2" stroke-linejoin="round"/><path d="M92 136L77 129" fill="none" stroke="#4a5060" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(300 0) scale(-1 1)"><path d="M91 133L145 141L140 159Q132 172 115 169Q98 165 93 149Z" fill="url(#lens)" stroke="url(#metal)" stroke-width="2.2" stroke-linejoin="round"/><path d="M92 136L77 129" fill="none" stroke="#4a5060" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M97 149Q102 163 117 166Q108 156 107 142Z" fill="#8fb0d8" opacity=".38"/><path d="M203 149Q198 163 183 166Q192 156 193 142Z" fill="#d6343f" opacity=".42"/><path d="M103 139L117 141L104 156Z" fill="#dfe9ff" opacity=".2"/><path d="M121 142L113 152" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/><path d="M93 133L143 140.5" fill="none" stroke="#f4f7ff" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/><g transform="translate(300 0) scale(-1 1)"><path d="M103 139L117 141L104 156Z" fill="#dfe9ff" opacity=".2"/><path d="M121 142L113 152" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/><path d="M93 133L143 140.5" fill="none" stroke="#f4f7ff" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/></g><path d="M144 143Q150 138 156 143" fill="none" stroke="url(#metal)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 20L92 38L126 72M90 112L66 20M90 91L82 130L62 156L80 156L56 184L84 180L72 208L100 198" fill="none" stroke="#8fb0d8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".16"/><path d="M66 20L92 38L126 72M90 112L66 20M90 91L82 130L62 156L80 156L56 184L84 180L72 208L100 198" fill="none" stroke="#8fb0d8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 241Q10 258 1 298M58 241L106 218M116 236L96 262L120 292" fill="none" stroke="#8fb0d8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M234 20L208 38L174 72M210 112L234 20M210 91L218 130L238 156L220 156L244 184L216 180L228 208L200 198" fill="none" stroke="#c82f3a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".16"/><path d="M234 20L208 38L174 72M210 112L234 20M210 91L218 130L238 156L220 156L244 184L216 180L228 208L200 198" fill="none" stroke="#c82f3a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M242 241Q290 258 299 298M242 241L194 218M184 236L204 262L180 292" fill="none" stroke="#c82f3a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g><rect width="300" height="340" fill="url(#shade)"/>
    </g>
    <rect x=".5" y=".5" width="299" height="339" rx="18" fill="none" stroke="#2c303b"/>
  </svg>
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
<div class="arcadeHero"><span class="arcadeEmblem">✦</span><h2>THE GAME</h2><p>PLAY · EARN · LEVEL UP</p></div><div class="arcadeCards"><button class="goldFeature arcadeGold" onclick="openGoldRush()"><div class="goldArt"><img src="https://raw.githubusercontent.com/dzxback-glitch/wolfboss/main/gold-wolf.png" alt="WolfBoss Gold Rush" decoding="async"><span class="featureTag">01 / GOLD RUSH</span></div><div class="goldCopy"><strong>GOLD RUSH</strong><span>Find gold. Earn WB.</span><b class="goldPlay">▶ PLAY NOW</b></div></button><div class="arcadeLocked"><span>🔒</span><b>COMING SOON</b><small>NEW CHALLENGE</small></div></div><div class="arcadeMore"><b>MORE GAMES</b><small>New games and events are coming soon!</small></div><div class="gameTiles"><div class="gameTile"><svg viewBox="0 0 64 64"><path d="M12 8l35 35-6 6L6 14V8zM52 8L17 43l6 6 35-35V8zM11 40l13 13M40 53l13-13"/></svg><b data-t="gameSlotOne"></b><small data-t="soon"></small></div><div class="gameTile"><svg viewBox="0 0 64 64"><path d="M8 24l12-14h24l12 14-24 31zM8 24h48M20 10l12 45 12-45"/></svg><b data-t="gameSlotTwo"></b><small data-t="soon"></small></div><div class="gameTile"><svg viewBox="0 0 64 64"><path d="M12 8h40v48H12zM19 15h26v21H19zM20 45h12M26 39v12M42 45h3"/></svg><b data-t="gameSlotThree"></b><small data-t="soon"></small></div></div><p class="hubFoot" data-t="gameNote"></p></section>
<section class="page" id="profile">
  <div class="profileTop"><h3 data-t="profileTitle"></h3><button id="profileBack" data-t="backHome"></button></div>
<div class="profileHero"><div class="profileIdentity"><div class="profilePortrait"><span id="profileInitial">🐺</span><img id="profilePhoto" alt="" referrerpolicy="no-referrer" hidden></div><div class="profileIdentityText"><b id="profileName">—</b><small id="profileLevel">—</small></div></div><div class="profileBalance"><small data-t="profilePoints"></small><strong><bdi id="profileWB">0</bdi> <span>WB</span></strong></div><div class="profileTrack"><i id="profileProgress"></i></div><small id="profileProgressText"></small></div>
<div class="profileTabs" role="group"><button class="selected" data-profile-tab="wallet" data-t="purse"></button><button data-profile-tab="swap" data-t="swap"></button><button data-profile-tab="withdraw" data-t="withdrawTitle"></button></div><div id="profileWalletPanel">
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
    render(d);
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
      part.style.width = t.have * 100 / t.goal + "%";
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
if (app.setHeaderColor) app.setHeaderColor("#050609");

// شاشة التحميل: تكمل كي توصل بيانات اللاعب
{const wolf=new Image();wolf.alt="Wolf Boss";wolf.src="data:image/webp;base64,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";wolf.style.cssText="display:block;width:100%;height:100%;object-fit:cover";$("art").append(wolf);}
// في الرئيسية الرسم يعمر العرض كامل، من الفوق باش الأذنين دايما يبانو
document.querySelector("#home .scene").setAttribute("preserveAspectRatio", "xMidYMin slice");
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
