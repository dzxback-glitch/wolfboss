export const MOBILE_THEME = `
/* Mobile surfaces and shared controls */
body{
 --wb-action:linear-gradient(112deg,#ffe6a2,#f8bd52 75%,#ffc961);
 --edge:#ffffff18;--ink:#0b0c10;--soft:#b4b6bf;
 --surface:linear-gradient(125deg,#1a1c23,#101116);
 background:radial-gradient(ellipse at 50% 0%,#28221b 0,transparent 39%),#08090d;
}
body header.profile{background:none;padding:8px 1px 5px;border:none}
.profile .who .tool,#headerGram{background:#15171c;border:1px solid var(--edge);border-radius:11px;min-height:34px}
.profile .who .tool{min-width:34px}
.profile .info{min-width:0}
#name,.profileIdentityText b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;display:block}
.profile .meta small,body small{color:var(--soft)}
.profile .meta bdi{color:#eee5cf}
.profile>.bar,body[data-page=home] .profile>.bar{height:4px;width:100%;border:0;margin:7px 0 4px;background:#ffffff15}
body[data-page=home] .meta{justify-content:space-between;gap:3px}
body[data-page=home] .profile .score{background:transparent;box-shadow:none;border:none;display:flex;align-items:center;justify-content:center;gap:9px;margin:6px 0 0;padding:0}
body[data-page=home] .profile .score #points{font-size:clamp(27px,4.55dvh,41px);letter-spacing:-.6px;color:#ffda83;text-shadow:0 2px 24px #fbb74c35}
body[data-page=home] .score .wb-unit{font-size:14px;color:#fae1ac}
body[data-page=home] .profile .score::before,body[data-page=home] .profile .score::after{display:block;position:static;content:"";transform:none;width:16%;height:1px;box-shadow:none;border:0;background:linear-gradient(90deg,transparent,#edbb6277);border-radius:0}
body[data-page=home] .profile .score::after{transform:rotate(180deg)}
body .card,body #friends .duo .card,body .profileHero,body .profileTabs,#sheet .panel .card{background:var(--surface);border:1px solid var(--edge);border-radius:16px;box-shadow:inset 0 1px #ffffff05}
body .cta:not(:disabled),body #home #btn:not(:disabled),body #friends #share:not(:disabled),body #tasks button:not(:disabled),body #sheet .cta:not(:disabled),body .profileTabs button.selected{background:var(--wb-action);color:#221506;border:1px solid #ffdf8d;box-shadow:0 4px 16px #0002,inset 0 1px #fff5;border-radius:12px}
body nav{background:#101116;gap:3px;padding:4px 4px max(5px,env(safe-area-inset-bottom));border:1px solid var(--edge);border-bottom:0;box-shadow:0 -4px 24px #0004}
body nav button:is([data-page]).on{background:linear-gradient(#ffc55b21,#fec25309);color:#ffcd70;border:0;box-shadow:none;border-radius:12px}
body nav button:is([data-page]).on svg{color:#ffcd70}
body nav button:is([data-page]).on::before{background:#ffce73;box-shadow:0 2px 13px #ffce7380;top:0}
body nav button[data-page]{padding:8px 0 5px;min-height:48px}
body nav button[data-page] span{font-size:clamp(9px,2.65vw,11px);letter-spacing:0}
button:focus-visible,[tabindex]:focus-visible{outline:2px solid #ffdd8d;outline-offset:-3px}
#home.on{gap:0 8px;padding-bottom:9px}
#home img.scene{width:100%;margin:0;border-radius:20px;mask-image:linear-gradient(transparent,#000 6%,#000 82%,transparent);-webkit-mask-image:linear-gradient(transparent,#000 6%,#000 82%,transparent)}
#home .chips{margin:-12px 0 0;gap:7px;background:linear-gradient(110deg,#1d1e23f5,#111217);border-radius:15px 15px 0 0;padding:9px 10px;border:1px solid var(--edge);border-bottom:0}
#home .chips .chip{color:#ffdc91;background:#ffffff09;padding:4px 7px;border-radius:8px;font-size:11px}
#home .chips #status{font-size:clamp(11px,3vw,13px);color:#faf7ed}
#home .cycle{margin:0 0 8px;border:0;background:#2c2d33;height:4px;border-radius:0 0 10px 10px;padding:0}
#home.working #btn:disabled{display:flex;align-items:center;justify-content:center;gap:11px;color:#ffe0a0;background:linear-gradient(110deg,#302719,#1c1916);font-size:20px;letter-spacing:1.6px;border-color:#fccc7850;direction:ltr}
#home.working #btn:disabled:before{content:"";display:block;position:static;transform:none;border-radius:50%;width:16px;height:16px;border:1.7px solid currentColor;background:linear-gradient(currentColor,currentColor) 50% 30%/1.5px 6px no-repeat,linear-gradient(currentColor,currentColor) 67% 59%/4px 1.5px no-repeat}
#home #wallet{color:#ffda8d;background:#17191f;border:1px solid var(--edge);width:52px}
#home #wallet.linked{border-color:#67e5bb70;color:#82edc6}
body #fab{background:var(--wb-action);color:#271802;border:1px solid #ffe9b4;box-shadow:0 4px 18px #0009}
body[data-page=home] #fab{bottom:calc(201px + env(safe-area-inset-bottom));right:max(23px,calc(50% - 217px))}
body[data-page=tasks] #fab{position:relative;inset:auto;flex:none;width:38px;height:38px;border-radius:12px}
.tasksHead{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:6px 0 10px}
.tasksHead h3{margin:0;flex:1}
#tasks .taskTabs{display:flex;gap:4px;background:#111318;padding:4px;border-radius:14px;margin:0 0 9px;border:1px solid var(--edge)}
#tasks .taskTabs button:not(:disabled){flex:1;min-width:0;background:none;color:#bbbcc5;box-shadow:none;border:0;padding:8px 3px;font-size:12px;min-height:38px}
#tasks .taskTabs button[aria-pressed=true]:not(:disabled){color:#ffdb8f;background:#382c1d;box-shadow:inset 0 0 0 1px #ffcd6838}
#tasks[data-group=daily] .permanent,#tasks[data-group=permanent] :is(.daily,.ads){display:none}
#tasks #taskList .row,#tasks .ads{margin:7px 0;gap:8px;border-radius:15px;background:var(--surface);padding:10px 9px;border:1px solid var(--edge)}
#tasks #taskList .taskReady{background:linear-gradient(110deg,#32281a,#1d1b18);border-color:#ffcb644d}
#tasks #taskList .taskDone{background:linear-gradient(110deg,#14251f,#101816)}
#tasks #taskList .taskDone .taskState{color:#90e3bf}
#tasks .taskIcon{width:35px;height:35px;background:#ffbf5810;border-radius:12px}
#tasks .grow{line-height:1.45;text-align:start;font-size:12px}
#tasks .grow small{font-size:11px;color:#f5cb77}
#tasks .taskState{margin-top:3px;color:#b6b9c4}
#tasks #taskList .actions button,#tasks #adBtn{font-size:11px;min-height:37px;padding:6px 10px;min-width:44px;border-radius:11px}
#tasks .actions{flex-wrap:wrap;max-width:42%;justify-content:end}
#tasks .actions:has(.join){flex-direction:column;gap:4px}
#tasks .actions:has(.join) button{width:100%}
#tasks .mini{max-width:100%}
#tasks .taskSummary{display:flex;align-items:center;gap:10px;color:#bcbec7;font-size:11px;margin:10px 2px}
.taskSummary i{flex:1;height:1px;background:var(--edge)}
.taskSummary b{color:#ffda87}
#top .season{padding:9px 6px;margin:6px 0;background:linear-gradient(125deg,#251f16,#14151a);border-color:#ffca7338}
#top #timer{font-size:clamp(18px,3dvh,26px);margin:1px 0}
#top #podium{margin:7px 0;padding-top:14px}
#top #podium .first .step{height:clamp(54px,9.4dvh,87px)}
#top #podium .second .step{height:clamp(46px,7.5dvh,70px)}
#top #podium .third .step{height:clamp(40px,6dvh,57px)}
#top .line{margin:4px 0;padding:5px 9px;min-height:38px;border-radius:11px;background:#ffffff06}
#top .me{position:static;margin:5px 0;padding:9px 12px;background:#2a2318;border-color:#ffc15744}
#top .wbPager:not([hidden]){display:flex;align-items:center;justify-content:center;direction:ltr;gap:14px;margin:4px 0}
#top .wbPager button{width:44px;min-height:32px;padding:0;font-size:21px;background:#1a1c22;border:1px solid var(--edge);border-radius:10px;color:#ffd886;box-shadow:none}
.wbPager span{font-size:11px;color:#ccc}
#friends .hero{background:linear-gradient(115deg,#35291a,#171619);padding:17px 12px;border-color:#ffce783d}
#friends .hero .bonus{color:#ffcf75}
#friends .steps{padding:6px 10px;background:#ffffff04;border-radius:14px;margin:10px 0}
#friends .steps li{padding:7px 3px;font-size:12px;text-align:start}
#friends .linkRow{background:#14161b;border-color:var(--edge);margin-bottom:10px}
#friends #link{direction:ltr;text-align:left}
#friends .duo .card{padding:10px 0}
#friends .duo .big{margin:3px 0;font-size:23px}
#sheet .panel{max-height:97%;padding-top:4px;background:#101116}
#sheet .sheetHead{background:#101116}
#sheet .wheelBox{width:clamp(146px,28dvh,226px)}
#sheet .day{padding:5px 1px}
#sheet .panel .card{margin:7px 0;padding:9px}
#sheet .panel .cta{margin-top:8px;min-height:40px;padding:8px}
#game .refHero{background:none;border:none}
#game .refHero p,#game .refHero small{display:none}
#game .refHero strong{font:800 12px Montserrat,sans-serif;letter-spacing:3px;color:#ffcf78}
#game .refHero h2{color:#fff;font-size:21px}
#game .refArt img{object-position:center;background:#0e0f12}
#game .refGold{border-color:#e8b45970;background:#101116;box-shadow:0 8px 22px #0003;border-radius:18px}
#game .refCopy{padding:9px 8px 10px}
#game .refPlay{background:var(--wb-action);box-shadow:none;width:86%;padding:10px 0;border-radius:12px}
#game .refMeta span{font-size:10px;color:#ffe1a1;background:#ffffff06}
#game .refTile small{font-size:9px}
#game .refTile{padding:8px 2px}
#game .refMore{font-size:12px;margin:5px 0;color:#d8d8de}
#profile .profileHero{background:radial-gradient(circle at top right,#44341e,#191a20 67%);border-color:#e3b55d45}
#profile .profileBalance{background:#08090e66}
#profile .profileTabs{padding:4px}
#profile .profileTabs button{min-height:38px}
html[lang=ar] :is(#tasks,#friends,#profile,#sheet,#top .me,#home .chips){direction:rtl}
html[lang=ar] :is(#tasks,#friends,#profile,#sheet) h3{text-align:right}
html[lang=ar] #friends .steps li::after{right:16px;left:auto}
html[lang=ar] :is(#wheel,.wheelBox,.profileTrack,.gramLine,.amount,#link,.mini){direction:ltr}
html[lang=ar] #tasks .grow{text-align:right}
html[lang=ar] #game :is(.refMore,.refPlay,.refTile small,.refMeta){letter-spacing:0}
@media(max-height:670px){
 #tasks #taskList .row,#tasks .ads{margin:4px 0;padding:6px 7px}
 #tasks .taskSummary{margin:6px 2px}
 #tasks .tasksHead{margin:1px 0 5px}
 #top .season,#top .me{padding:5px 4px;margin:3px 0}
 #top #podium .face{scale:.85}
 #top .line{margin:2px 0;padding:3px 7px}
 #home .chips{padding:6px 7px}
 body[data-page=home] #fab{bottom:calc(186px + env(safe-area-inset-bottom))}
 #friends .steps li{padding-block:4px}
 #friends .hero{padding:8px}
 #friends .duo .card{padding:6px 0}
 #game .refTile{padding:4px 1px}
}
@media(prefers-reduced-motion:no-preference){
 body .page.on{animation:wbEnter .22s ease-out}
 @keyframes wbEnter{from{opacity:.4;transform:translateY(4px)}to{opacity:1;transform:none}}
}
@media(prefers-reduced-motion:reduce){body *,body *::before,body *::after{animation-duration:.01ms!important;animation-iteration-count:1!important}}
#tasks #rewardStrip{display:block;width:100%;margin:12px 0 0;border:1px solid #f6c66b45;border-radius:15px;background:radial-gradient(ellipse at top right,#3b3020,#121318 80%);color:#ffe1a0;padding:13px 10px;text-align:start}
#tasks[data-group=permanent] #rewardStrip{display:none}
#rewardStrip .stripTop,#rewardStrip .stripFoot{display:flex;align-items:center;justify-content:space-between;font-size:12px}
#rewardStrip .stripFoot{font-size:11px;color:#f8c66b}
#rewardDays{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:12px 0}
#rewardDays span{font-size:11px;display:grid;text-align:center;gap:4px;background:#08090d70;color:#f8f6ec;border:1px solid var(--edge);border-radius:10px;padding:7px 0}
#rewardDays small{font-size:10px}
#rewardDays .past{color:#8fe7bf;background:#173027}
#rewardDays .today{border-color:#ffd574;background:#5e4520}
#tasks[data-group=permanent] #taskList .row{padding:6px 9px;margin:5px 0}
#tasks .actions:has(.join){gap:3px}
#tasks .actions:has(.join) button{min-height:30px;padding:3px 7px}
#tasks #taskList .grow .taskState{margin-top:2px}
#tasks #taskList .mini{margin-top:3px;height:4px}
#top #topList .line{min-height:34px;padding:3px 8px}
#top #topList .line .pic{width:27px;height:27px}
#top .wbPager{margin:0}
#top .wbPager button:disabled{opacity:.4}
#top .me{padding:7px 9px}
#game .refHero h2{display:flex;justify-content:center;align-items:center;gap:6px;font-style:normal}
#game .refHero strong{direction:ltr}
#game .refMeta span{padding:5px 6px}
#game .refMeta b{font-weight:500}
#game .refPlay{direction:ltr}
#game .refPlay span{display:inline}
#game .refArt{display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse,#47351b,#0e0f13 82%)}
#game .refArt img{background:transparent}
#game .refGold{min-height:210px}
#sheet .wheelBox{max-width:calc(100dvh - 450px);min-width:138px}
#sheet .wheelBox #wheel span{font-size:clamp(10px,2dvh,15px)}
#tasks .grow small,#adText{direction:ltr;unicode-bidi:isolate!important}
@media(max-height:780px){
 #tasks[data-group=permanent] #taskList .row{padding:5px 8px;margin:4px 0}
 #tasks .taskTabs button:not(:disabled){padding:4px;min-height:33px}
 #tasks .taskTabs{margin-bottom:5px}
 #tasks .taskSummary{margin:6px 2px}
 #tasks .tasksHead{margin:2px 0 6px}
 #top .line{margin:2px 0}
 #top .season{padding:6px}
}
@media(max-height:680px){
 #tasks[data-group=permanent] #taskList .row .taskState{display:none}
 #tasks .grow{font-size:11px}
 #tasks[data-group=permanent] #taskList .row{padding:4px 7px;margin:4px 0}
 #tasks .grow small{font-size:10px}
 #tasks .taskTabs button:not(:disabled){font-size:11px;padding:3px}
 #tasks .taskSummary{margin:3px 2px}
 #tasks .taskTabs{padding:2px}
 #tasks .actions:has(.join) button{min-height:29px}
 #top .season small{font-size:10px}
 #top .season{margin:1px 0}
 #top #podium{margin:2px 0;padding-top:12px}
 #friends .steps{padding:2px 4px;gap:2px;margin:6px 0}
 #friends .steps li{font-size:11px;padding:1px}
 #friends .hero .bonus{font-size:24px}
 #friends .duo .card{padding:4px}
 #friends .duo .big{font-size:18px;margin:0}
 #friends .hero,#friends .linkRow{margin:5px 0}
 #friends .hero{font-size:11px}
 #friends h3,#profile .profileTop h3{margin-block:5px}
 #profile .profileHero{margin:4px 0;padding:8px}
 #profile .profileIdentity{margin:0;padding-bottom:4px}
 #profile .profileBalance{margin:4px 0;padding:4px}
 #profile .profileBalance strong{font-size:18px}
 #profile .profileTabs{margin:4px 0}
 #profile .price,#profile .purse{margin:5px 0;padding:7px}
 #profile .profilePortrait{width:38px;height:38px}
 #game .refMeta span{font-size:9px}
}
@media(max-height:615px){
 #tasks[data-group=permanent] #taskList .taskIcon{display:none}
 #tasks[data-group=permanent] #taskList .row{padding:4px 6px;margin:3px 0;min-height:0}
 #tasks #taskList .actions button{min-height:32px;padding:4px 7px}
 #tasks #taskList .actions:has(.join){flex-direction:row;max-width:55%;flex-wrap:nowrap}
 #tasks #taskList .actions:has(.join) button{width:auto;font-size:10px;padding:2px 4px}
 #tasks #taskList .mini{height:3px;margin-top:1px}
 #tasks #taskList .grow{line-height:1.3}
 #tasks #rewardStrip{padding:7px 9px;margin-top:6px}
 #rewardDays{margin:7px 0}
 #profile .profileHero{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:3px}
 #profile .profileIdentity{border:none;padding:0;min-width:0}
 #profile .profileBalance{margin:0;background:none;border:none}
 #profile .profileTrack,#profileProgressText{grid-column:1/-1}
 #profile .profileTop{margin-bottom:3px}
 #profile .profileTabs button{min-height:33px}
 #profile #purseOff small{font-size:10px}
 #profile .profileBalance strong{font-size:15px}
 #profile .profilePortrait{flex:none}
}
#tasks .actions:has(.join) button.join:not(:disabled){color:#ffdb8a;border:1px solid #ffcf795e;box-shadow:none;background:#42341f}
body[data-page=tasks] #fab svg{color:#251607}
@media(min-height:750px){#tasks .taskTabs{margin-top:10px}#rewardStrip .stripTop{font-size:13px}#rewardDays span{padding:11px 1px}}
#langMenu{background:#14161b;border-color:#51432b}
#langMenu button.on{background:#342919;color:#ffdf9a;border-color:#74562a}
#sheet .panel{overscroll-behavior:contain}
#top .wbPager button:enabled{cursor:pointer}
html[lang=ar] #profile .purse small{text-align:start}
`;
