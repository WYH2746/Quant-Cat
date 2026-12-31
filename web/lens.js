(()=>{const s=document.createElement("style");s.textContent="/* 小绘的猫爪图解 */\n.lnCat{display:inline-block;flex:none;width:64px;aspect-ratio:1;vertical-align:middle;background:url(lens.webp) 0 0/200% 200% no-repeat;border-radius:18%;box-shadow:0 0 0 2px #173750,0 4px 0 #41797c}\n.lnFace1{background-position:100% 0}.lnFace2{background-position:0 100%}.lnFace3{background-position:100% 100%}\n.lnDuo{display:flex;width:100%;gap:8px;margin-top:12px;flex-wrap:wrap}\n.task .sidebar .lnDuo button,.miniTools button[data-l-extra],dialog.study .inkTurn [data-l-open]{display:flex;flex:1 1 120px;align-items:center;justify-content:center;width:auto;min-width:0;margin:0;gap:7px;min-height:41px;padding:5px 8px;border-radius:10px;font-size:15px;font-weight:700;cursor:pointer}\n.task .sidebar [data-l-open],.miniTools button[data-l-extra],dialog.study .inkTurn [data-l-open]{background:#143e5e;border:1.5px solid #50b6ca;color:#b6f5ff}\n.task .sidebar .lnDuo .lnCat,.task .sidebar .lnDuo .chalkFace,.miniTools .lnCat,dialog.study .inkTurn .lnCat{width:28px;box-shadow:none}\n.task .sidebar .lnDuo button small{margin-left:auto;font-size:12px;white-space:nowrap}\n.lnDuo button:hover{filter:brightness(1.12)}\ndialog.study .inkTurn [data-l-open],.miniTools button[data-l-extra]{flex:none}\ndialog.study .inkTurn [data-l-open]{font-size:14px;min-height:36px;padding:3px 8px}\n.inkTurn:has([data-l-open]){display:flex;justify-content:flex-end}\n\ndialog.study [data-l-album]{display:flex;flex-wrap:wrap;justify-content:flex-start;background:#124358;color:#aef5f0;border-color:#399f9d;width:100%;gap:10px;padding:9px 13px;margin:10px 0;text-align:left;font-size:16px}\n[data-l-open] small:empty{display:none}\n[data-l-album] .lnCat{width:43px;box-shadow:0 0 0 1px #88eee0}\n[data-l-count]{font-size:14px;margin-left:auto}\ndialog.study.lnDesk{width:min(805px,96vw);max-height:95dvh;background:#10334a;border:2px solid #64bacb;color:#e9faff;line-height:1.55;scrollbar-color:#55a2aa #113348;overflow-anchor:none;overflow-wrap:anywhere}\n.lnDesk .studyHeading{background:linear-gradient(110deg,#136565,#15344f);border-color:#508399}\n.lnDesk .studyHeading .shut{background:#153351;border-color:#5f94b3}\n.lnDesk [hidden]{display:none!important}\n.lnWrap,.lnWrap *{min-width:0;box-sizing:border-box}\n.lnWrap{padding:12px 18px 17px;font-size:16px}\n.lnWrap :is(i,em){font-style:normal}\n.lnWrap :is(p,b,strong,ol,details){padding:0;margin:0;color:inherit;font-size:inherit;line-height:inherit}\n.lnWrap p{font-weight:500}\n.lnWrap :focus[tabindex=\"-1\"]{outline:none}\n.lnWrap :is(button,input,select,summary):focus-visible{outline:3px solid #f27c49;outline-offset:2px}\n.lnDesk .lnWrap :is(button,input,select){border:1.5px solid #5897a7;border-radius:9px;background:#1c4764;color:#e9ffff;min-height:38px;padding:6px 12px;line-height:1.42;font:inherit;font-size:15px;cursor:pointer}\n.lnDesk .lnWrap button{font-weight:700}\n.lnBar,.lnTopic,.lnActions,.lnProgress,.lnFilters,.lnPages,.lnTotal,.lnNone{display:flex;gap:10px;align-items:center;justify-content:space-between}\n.lnBar{color:#b8ebeb;font-weight:650;font-size:14px}\n.lnDesk .lnBar button,.lnDesk .lnTopic button{padding:4px 11px;font-size:14px;min-height:33px;flex:none}\n.lnBar [data-l-score]{margin-right:auto}\n.lnDesk .lnBar [aria-pressed=\"true\"]{background:#ffe092;color:#502f24;border-color:#ebbf70}\n.lnTopic{color:#ffdd96;margin:11px 0 3px;font-size:18px}\n.lnSave:not(:empty){color:#ffda8d;margin-top:5px;font-size:14px}\n.lnWrap details{border:0;background:transparent}\n.lnWrap summary{width:fit-content;cursor:pointer;padding:4px 0;font-weight:650;font-size:15px;color:inherit}\n.lnPrompt summary{font-size:14px;color:#c4e6fb}\n.lnPrompt p,.lnEnd details p{white-space:pre-line}\n.lnPrompt p{margin:5px 0;padding:12px 14px;background:#0b273e;border-radius:10px}\n.lnPaper{background:radial-gradient(#87bfb744 1px,transparent 1.3px) 0 0/11px 11px,#edfbf4;border:2px solid #7cc2bb;color:#163953;box-shadow:0 4px #498f99;border-radius:17px;margin:7px 0 3px;padding:15px}\n.lnBrief{background:linear-gradient(120deg,#6edac6,#ffdc98);border:2px solid #193e53;border-radius:14px;display:flex;align-items:center;gap:20px;padding:13px;box-shadow:0 3px #42737d}\n.lnBrief .lnCat{width:86px}\n.lnBrief>div{flex:1;position:relative;border:2px solid #193e53;border-radius:16px;background:#fffbee;box-shadow:0 3px #44417239;padding:10px 15px}\n.lnBrief>div:before{content:\"\";position:absolute;width:12px;height:12px;top:calc(50% - 7px);left:-8px;transform:rotate(-45deg);background:inherit;border:solid #193e53;border-width:2px 0 0 2px}\n.lnBrief small{font-weight:700;color:#11665e;font-size:14px;line-height:1.45;display:block}\n.lnBrief b{display:block;font-size:19px;margin-top:4px;line-height:1.45}\n.lnProgress{justify-content:flex-end;margin:10px 2px 6px;font-size:15px;font-weight:650}\n.lnProgress strong{border-radius:7px;background:#17505d;color:#fff2bd;padding:2px 10px;font-size:14px}\n.lnPlot{background:#fffefa;border-radius:12px;border:1.5px solid #a5c7bb;padding:14px;box-shadow:0 2px #b8d5c8}\n.lnChart{display:grid;grid-template-columns:1.2fr 1fr;gap:16px;align-items:center}\n.lnChart svg{width:100%;display:block;max-height:280px;overflow:visible}\n.lnChart text{font-family:inherit;font-size:14px;font-weight:800;fill:#173651;text-anchor:middle}\n.lnChart .lnSumName{font-size:14px;fill:#45617a}\n.lnChart [data-l-sum]{font-size:var(--ln-size,20px);fill:#135a61}\n.lnChart [data-l-plot]{cursor:pointer}\n.lnChart .lnDot circle,.lnChart .lnDatum{stroke:#294960;stroke-width:1.7}\n.lnChart .lnSlice{stroke:#173651}\n.lnChart [data-mark=hit] :is(.lnDatum,.lnSlice),.lnChart .lnActive .lnDot circle{stroke:#00715e;stroke-width:3}\n.lnChart [data-mark=hit] .lnDot circle{fill:#005b53}\n.lnChart [data-mark=miss] .lnDot circle{fill:#a24b30}\n.lnChart [data-mark]:not([data-mark=\"\"]) .lnDot text{fill:white}\n.lnChart .lnActive :is(.lnDatum,.lnSlice){filter:drop-shadow(0 2px 2px #10294077)}\n.lnLegend{display:grid;gap:8px}\n.lnDesk .lnPlot button{display:flex;align-items:center;position:relative;gap:8px;background:#f5f8fa;color:#1c3a54;border:1.5px solid #8ba5b0;line-height:1.45;box-shadow:0 2px #98acb6;min-height:45px;padding:7px 11px}\n.lnPlot button>span{flex:1;display:flex;gap:8px;justify-content:space-between;align-items:center;text-align:left}\n.lnPlot button em{font-weight:800;font-size:17px;color:#244566}\n.lnPlot button i{font:800 15px/1 system-ui;display:grid;place-items:center;flex:none;border-radius:50%;width:25px;height:25px;background:var(--shade);border:1.5px solid #153953;color:#153953}\n.lnPlot button strong:not(:empty){border-radius:50%;background:#007561;color:white;position:absolute;top:-9px;right:2px;font:800 15px/20px system-ui;width:20px;height:20px;box-shadow:0 0 0 1.5px white;z-index:1}\n.lnDesk .lnPlot [data-mark=hit]{background:#e1fbef;border-color:#208976;box-shadow:0 2px #278675}\n.lnDesk .lnPlot [data-mark=miss]{background:#fff1dd;border-color:#c97851;box-shadow:0 2px #c97851}\n.lnPlot [data-mark=miss] strong:not(:empty){background:#9e442f}\n.lnDesk .lnPlot button.lnActive{outline:2px solid #164367;outline-offset:2px}\n.lnDesk .lnPlot button:focus-visible{outline:3px solid #db642a;outline-offset:2px}\n@media(hover:hover){.lnDesk .lnPlot button:enabled:hover{background:#ffefc5;filter:none}.lnChart [data-l-plot]:hover :is(.lnDatum,.lnSlice){filter:brightness(1.1)}}\n.lnNodes{display:grid;gap:12px;grid-template-columns:repeat(var(--n),minmax(0,1fr));position:relative}\n.lnDesk .lnNodes button{flex-direction:column;border-top:6px solid var(--shade);gap:5px;justify-content:flex-start;padding:10px 6px}\n.lnNodes button>span{flex-direction:column;justify-content:center;gap:2px;text-align:center}\n.lnNodes button b{font-weight:600;color:#385369;font-size:14px}\n.ln-rack{background:linear-gradient(#0000 calc(100% - 10px),#bf7e54 0);padding:8px 5px 11px;border-radius:6px}\n.ln-rack button:nth-child(odd){transform:rotate(-1.8deg)}\n.ln-rack button:nth-child(even){transform:rotate(1.8deg)}\n.ln-path{gap:24px}\n.lnRouteStep{display:grid;position:relative}\n.lnDesk .lnLegend button{padding-right:13px}\n.ln-path .lnRouteStep:not(:last-child):after{content:\"→\";position:absolute;right:-23px;top:calc(50% - 15px);font:700 21px/1 system-ui;color:#216a70}\n.ln-fork{padding-top:29px}\n.ln-fork:before{content:\"\";height:13px;border:solid #397984;border-width:0 2px 2px 0;position:absolute;top:-1px;left:calc(50% - 2px)}\n.ln-fork:after{content:\"\";position:absolute;top:12px;left:calc(50% / var(--n) - 4px);right:calc(50% / var(--n) - 4px);height:2px;background:#397984}\n.ln-fork button:before{content:\"\";position:absolute;bottom:calc(100% + 6px);height:17px;width:2px;background:#397984}\n.ln-loop{grid-template-columns:repeat(6,minmax(0,1fr));background:radial-gradient(ellipse at center,#0000 54%,#9dccc8 55% 56%,transparent 57%);gap:10px;position:relative}\n.ln-loop:after{content:\"↻\";font:700 40px/1 sans-serif;color:#138377;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);pointer-events:none}\n.lnDesk .ln-loop button{padding:5px 6px;gap:5px;min-height:60px;flex-direction:row}\n.ln-loop button:nth-child(1){grid-area:1/3/2/5}\n.ln-loop button:nth-child(2){grid-area:2/5/3/7}\n.ln-loop button:last-child{grid-area:2/1/3/3}\n.ln-loop.lnN3 .lnCat{display:none}\n.ln-loop.lnN4 button:nth-child(3){grid-area:3/3/4/5}\n.ln-loop.lnN5 button:nth-child(3){grid-area:3/4/4/6}\n.ln-loop.lnN5 button:nth-child(4){grid-area:3/2/4/4}\n.ln-loop.lnN3{row-gap:38px}\n.lnReply,.lnNote,.lnNone{display:flex;align-items:center;gap:15px;padding:12px 14px;border-radius:12px;margin-top:12px}\n.lnReply{background:#dbf4e4;border:1px solid #8fc5a8;color:#114d42}\n.lnReply.lnOops{background:#ffeddb;border-color:#e4b780;color:#813922}\n.lnNote{background:#164b58;color:#fffefa}\n.lnNote b{color:#ffdc7b}\n.lnNote .lnCat{width:69px}\n.lnReply .lnCat{width:49px}\n.lnReply b,.lnNote b,.lnEnd li b{display:block;margin-bottom:2px}\n.lnEnd details{background:#fffdf3;border:1px solid #b3cec1;border-radius:10px;padding:5px 12px;margin-top:10px;color:#193e55}\n.lnEnd details>p,.lnEnd li{border-top:1px dashed #b8ba9b;padding:7px 0}\n.lnEnd li{list-style:none}\n.lnEnd li b{font-size:14px;color:#155f56}\n.lnActions{flex-wrap:wrap;gap:9px;margin-top:13px}\n.lnDesk .lnActions button{background:#fffaed;border-color:#a79e82;color:#424359;box-shadow:0 2px #b7ae95}\n.lnDesk .lnActions [data-l-show],.lnDesk .lnActions [data-l-next]{margin-left:auto;color:white;background:#16566a;border-color:#0f4655;box-shadow:0 2px #12414b}\n.lnFilters,.lnTotal,.lnPages{margin:14px 0 12px}\n.lnFilters select{flex:1}\n.lnDesk .lnFilters input{cursor:text;background:#09253a;flex:1.45}\n.lnFilters input::placeholder{color:#b6d2de}\n.lnTotal,.lnPages{color:#ffe2a5}\n.lnIndex{display:grid;grid-template-columns:1fr 1fr;gap:11px}\n.lnDesk .lnIndex button{background:#fff6de;border:1px solid #e1c386;box-shadow:0 2px #b89d71;gap:12px;justify-content:flex-start;text-align:left;color:#11334c;padding:9px}\n.lnMini{display:grid;place-items:center;flex:none;width:80px;height:55px;border-radius:8px;background:#16445a}\n.lnMini svg{width:92%}\n.lnRing{display:block;border-radius:50%;width:41px;height:41px;mask:radial-gradient(circle,transparent 42%,black 44%)}\n.lnIndex small{font-size:13px;color:#11665e;display:block;margin-bottom:3px}\n.lnNone{justify-content:center}\n@media(max-width:1050px){.task .sidebar .lnDuo button small{display:none}}\n@media(max-width:760px){\n .lnDuo{margin:0;flex-basis:100%}\n .task .sidebar .lnDuo button{min-height:37px;font-size:14px;padding:4px 6px;gap:6px}\n .task .sidebar .lnDuo .lnCat,.task .sidebar .lnDuo .chalkFace{width:25px}\n .lnWrap{padding:9px 10px 14px;font-size:15px}\n .lnDesk .lnWrap :is(input,select,button){font-size:14px;padding:6px 9px}\n .lnFilters{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}\n .lnDesk .lnFilters input{grid-column:1/-1;width:100%;font-size:16px}\n .lnDesk .lnFilters select{width:100%;padding:6px 3px}\n .lnIndex{grid-template-columns:1fr}\n .lnBrief{padding:10px;gap:13px}\n .lnBrief>div{padding:8px 10px;border-radius:13px}\n .lnBrief b{font-size:16px}\n .lnBrief small{font-size:13px}\n .lnBrief .lnCat{width:58px}\n .lnDesk .lnPlot button{padding:6px 8px;gap:6px}\n .lnNodes{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}\n .lnDesk .lnNodes button{flex-direction:row;padding:6px 5px}\n .lnPlot button em{font-size:15px}\n .lnNodes button b{font-size:13px}\n .lnNodes:not(.ln-loop) > button:last-child:nth-child(odd){grid-column:1/-1}\n .lnNodes:not(.ln-loop,.ln-rack){grid-template-columns:1fr;padding:0}\n .lnNodes:not(.ln-loop,.ln-rack) button>span{flex-direction:row;justify-content:space-between;text-align:left;gap:7px}\n .lnNodes:not(.ln-loop,.ln-rack) button{min-height:40px;border-top:1px solid #8ba5b0;border-left:6px solid var(--shade);padding:5px 9px}\n .lnNodes.ln-fork{padding-left:16px}\n .ln-fork:before{top:0;bottom:calc(50% / var(--n) - 3px);left:2px;width:2px;height:auto;background:#397984;border:none}\n .ln-fork:after{display:none}\n .ln-fork button:before{width:14px;height:2px;left:-20px;bottom:calc(50% - 1px)}\n .ln-path{gap:14px}\n .ln-path .lnRouteStep:not(:last-child):after{content:\"↓\";font-size:15px;right:calc(50% - 5px);top:100%}\n .ln-loop{grid-template-columns:repeat(6,minmax(0,1fr));gap:7px}\n .lnDesk .ln-loop button{flex-direction:column;padding:4px;gap:2px}\n .ln-loop button i{font-size:13px;width:21px;height:21px}\n .ln-loop.lnN3{row-gap:30px}\n}\n@media(max-width:600px){\n .lnDesk .lnTopic button,.lnDesk .lnBar button{padding:4px 8px}\n .lnTopic{font-size:16px}\n .lnPaper{padding:9px}\n .lnChart{grid-template-columns:1fr;gap:9px}\n .lnChart svg{height:155px;max-width:100%}\n .lnChart text{font-size:16px}\n .lnChart .lnNumber{font-size:14px}\n .lnLegend{grid-template-columns:1fr 1fr;gap:8px}\n .lnLegend button>span{flex-direction:column;align-items:flex-start;gap:0}\n .lnLegend button>span b{font-size:13px}\n .lnLegend button:last-child:nth-child(odd){grid-column:1/-1}\n .lnLegend button:last-child:nth-child(odd)>span{flex-direction:row;align-items:center;gap:6px}\n .lnPlot{padding:9px}\n .lnProgress{font-size:14px;margin:11px 0 7px}\n .lnReply,.lnNote{gap:10px;padding:10px 11px}\n .lnNote .lnCat{width:51px}.lnReply .lnCat{width:43px}\n .lnActions{gap:7px}\n .lnDesk .lnActions button{padding:6px 8px}\n .miniTools:has([data-l-extra]){gap:6px}\n .miniTools:has([data-l-extra]) .inkLaunch,.miniTools button[data-l-extra]{flex:1;font-size:13px;gap:4px;padding:4px}\n .miniTools:has([data-l-extra]) :is(.pupil,.lnCat){width:23px}\n}\n@media(max-width:450px){\n \n \n \n .lnDesk .lnNodes.ln-rack button{flex-direction:column;gap:3px}\n}\n@media(max-width:365px){\n .lnBrief .lnCat{width:44px}.lnBrief{padding:8px 6px;gap:10px}\n .lnWrap{padding:6px 7px 11px}\n .lnPaper{padding:7px}\n .lnBar{font-size:13px;gap:5px}\n .lnDesk .lnPlot button{padding:5px;gap:4px}\n .lnDesk .lnLegend button{padding-right:10px}\n .lnPlot button i{width:21px;height:21px;font-size:13px}\n .lnDesk .lnActions button{font-size:13px;padding:5px 7px}\n .miniTools:has([data-l-extra]) :is(.pupil,.lnCat){display:none}\n .lnDuo{gap:5px}.task .sidebar .lnDuo button{font-size:13px;gap:4px}\n}\n@media(prefers-reduced-motion:no-preference){\n .lnReply .lnCat,.lnNote .lnCat{animation:lnBob .35s ease-out both}\n @keyframes lnBob{0%{transform:translateY(4px) rotate(-9deg)}48%{transform:translateY(-3px) rotate(6deg)}100%{transform:none}}\n}\n#response .lnShort{font-size:17px;color:#fff3d5;line-height:1.7;margin-top:7px;font-weight:600;overflow-wrap:anywhere}\n#response details.lnFull{padding:0;border:0;background:transparent;margin:6px 0}\n#response .lnFull summary,.study .reading .lnTip summary{cursor:pointer;width:fit-content;padding:4px 0;line-height:1.6;font-size:15px;font-weight:700}\n#response .lnFull summary{color:#9ceadc}\n#response .lnFull [data-z-source]{white-space:pre-line;margin:3px 0 9px;line-height:1.8}\n.study .reading .lnPlain{font-size:17px;font-weight:600;line-height:1.7;color:#3d2d41}\n.study .reading .lnTip summary{color:#20516a}\n.study .reading .lnTip summary:focus-visible{outline:2px solid #215a7e;outline-offset:2px}\n.study .reading .lnTip{background:none;border:0;color:#275468;font-size:15px;padding:0;margin:6px 0 0}\n@media(max-width:600px){#response .lnShort,.study .reading .lnPlain{font-size:16px}}\n\n";document.head.append(s)})()
;
window.CatMentor = {
'trade-0':['十箱鱼里，哪种鱼平均能卖最多的钱？','先算每种鱼平均能开出几条。','红鲷鱼卖的钱最多。平均每 10 箱，沙丁鱼卖 5×2＝10 币，红鲷鱼卖 4×6＝24 币。黄金鱼虽贵，平均只有 1 条，卖 16 币。'],
'trade-1':['灯亮了，箱子里就一定是黄金鱼吗？','沙丁鱼和红鲷鱼会不会也让灯亮？','不一定。按 100 箱算，沙丁鱼平均亮 50×10%＝5 箱。红鲷鱼亮 40×20%＝8 箱。亮灯的箱子里，光普通鱼就有 13 箱。'],
'trade-2':['把两箱开出黄金鱼的概率相加，哪种情况算了两次？','两箱能同时开出黄金鱼吗？','两箱都是黄金鱼时，左右两箱各算了一次。两箱独立，这种情况占 20%×20%＝4%。所以要减回一次，得到 20%＋20%−4%＝36%。'],
'trade-3':['放走第一网后，剩下的机会为什么比只捞一网更值钱？','第二网捞到小鱼，非得留下吗？','因为第二网还能挑。捞到值 16 币的黄金鱼就留下，捞到值 2 币的沙丁鱼就再试一次。最后一网平均值 5 币，比 2 币多。'],
'trade-4':['船走了上、上、下、下。第二拍到了第 8 格，能收鱼吗？','写下每一拍结束时小船在哪一格。','不能，要看第四拍。船从第 6 格走到 7、8、7、6。第二拍虽然经过鱼网，收网时已经回到第 6 格了。'],
'trade-5':['第二拍铃就响了，最后两拍能接出几条成功航线？','列出最后两拍的所有走法。','有 4 条。最后两拍可以是上上、上下、下上、下下。只要响过铃就算赢，哪怕后来又退回第 6 格。'],
'trade-6':['我在第 4 格，下一拍有一半机会到家。最终胜率也只有一半吗？','先往下走一步就输了吗？','最终胜率更高。往上走一步就赢，往下只退到第 3 格，仍有机会。比如接着往上走两步，也能到第 5 格。'],
'trade-7':['顺潮时，能把相邻两格的胜率相加再除以 2 吗？','想象有 10 艘船一起出发。','不能，往上比往下更容易。平均每 10 艘船里，6 艘上移，4 艘下移。所以要算 0.6×上格胜率＋0.4×下格胜率。'],
'trade-8':['多放 2 币现金，涨价和跌价时能拿到的钱会相差更多吗？','把两种情况下的钱各加 2，再相减。','差距不变。比如原来涨时有 7 币，跌时有 3 币，相差 4 币。各加 2 币后变成 9 币和 5 币，还是差 4 币。'],
'trade-9':['我借一箱鱼卖掉，明天鱼价越低，为什么越省钱？','船长要我还一箱鱼，还是还固定的钱？','借的是鱼，得买回一箱还给船长。鱼价跌到 8 币，买回就比涨到 16 币少花 8 币。卖空后，买回价越低，手里剩的钱越多。'],
'trade-10':['鱼价涨到 20 币，比敲铃线高 5 币，我能领 5 币吗？','票上写的奖金会随鱼价变吗？','只能领 3 币。鱼价达到 15 币就响铃，响铃后奖金固定是 3 币。涨到 20 币也不会多领。'],
'trade-11':['我有一张看涨券，再买些鱼，能让涨跌时的收入一样吗？','鱼价上涨时，券和鱼各会多赚还是少赚？','不能。鱼价涨时，券已经多付 6 币，再买鱼会让差距更大。卖空 0.75 箱，涨时买回多花 0.75×8＝6 币，刚好抵消。'],
'trade-12':['黄金鱼从 18 币涨到 20 币，每箱报价也要涨 2 币吗？','平均每 10 箱有几条黄金鱼？','每箱只要涨 0.2 币。平均每 10 箱只有 1 条黄金鱼，多卖 2 币。分到每一箱，就是 2÷10＝0.2 币。'],
'trade-13':['黄金鱼亮灯率是沙丁鱼的 7 倍，亮灯的箱数也是 7 倍吗？','先比一比两种鱼各有多少箱。','两种鱼平均亮灯的箱数一样。按 100 箱算，沙丁鱼亮 70×10%＝7 箱。黄金鱼更容易亮，但数量少，只亮 10×70%＝7 箱。'],
'trade-14':['只要开出红鲷鱼，就一定能把它带走吗？','如果另一箱是黄金鱼呢？','还要看另一箱。碰上黄金鱼就得选更贵的黄金鱼。能带走红鲷鱼的搭配只有红红、红沙、沙红这三种。'],
'trade-15':['黄金鱼变多了，我为什么更愿意放走眼前的鱼？','比较一下最后一网原来和现在的均价。','因为再捞一网更值钱了。平均每 10 网，少 1 条值 2 币的沙丁鱼，多 1 条值 16 币的黄金鱼。每网平均多卖 (16−2)÷10＝1.4 币。'],
'trade-16':['两次向下，我分别画上左爪和右爪，会多算航线吗？','交换两只爪印，船走的路线变了吗？','会，同一条路算了两遍。比如第 2 拍和第 5 拍往下，交换爪印也没改变方向。所以 6×5 要除以 2，得到 15 条。'],
'trade-17':['在第 8 格碰铃，最后停在第 6 格。把碰铃后的方向都反过来，会停在哪一格？','原来的终点比第 8 格低几格？','会停在第 10 格。原来从 8 到 6，往下走了 2 格。反过来就往上走 2 格，得到 8＋2＝10。'],
'trade-18':['我从第 3 格出发，同伴从第 2 格出发，为什么我们的胜率加起来正好是 1？','把 0 到 5 的航道左右翻过来。','把航道翻过来，起点 3 变成 2，终点 5 变成 0。上下机会一样，所以从 3 出发赢的概率，等于从 2 出发输的概率。两人的胜率相加就是 1。'],
'trade-19':['退潮时，从 3 到 4 和从 2 到 3，胜率提高得一样多吗？','从第 3 格出发，10 艘船里平均有几艘上移？','从 3 到 4 提升更多。平均每 10 艘船，4 艘上移，6 艘下移。前 4 艘多出的胜率，正好抵消后 6 艘少掉的。所以上移一格的增幅是下移一格降幅的 6÷4＝1.5 倍。'],
'trade-20':['今天鱼价 11 币，能用它算出明天看涨券付多少钱吗？','哪一天的鱼价决定这张券能领多少钱？','要看明天的鱼价。涨到 16 币，超过行权价 10 币，领 16−10＝6 币。跌到 8 币，没超过 10 币，就领不到钱。'],
'trade-21':['卖空 0.75 箱鱼后，涨价和跌价时需要留的现金一样多吗？','算出买回鱼的花费，再加上要留给持券人的钱。','两边都要留 12 币。涨时买回鱼花 0.75×16＝12 币，正好剩 0 币。跌时只花 0.75×8＝6 币，剩的 6 币正好等于保底券赔的钱。'],
'trade-22':['把敲铃线从 22 币改成 24 币，原来的鱼和现金还够用吗？','鱼价是 15 币或 25 币时，铃还会跟原来一样响吗？','够用。涨到 25 币，两条线都过了，照付 7 币。跌到 15 币，两条线都没过，仍付 0 币。两种结果都没变，原来的搭配就不用改。'],
'trade-23':['手里有一张看跌券，要让涨跌时的收入一样，买的鱼该在哪边多赚？','先看券在哪种行情下不付钱。','鱼要在涨价时多赚 3 币。跌到 6 币，看跌券会补 9−6＝3 币，涨到 18 币却不付钱。买 0.25 箱鱼，涨时正好多赚 (18−6)×0.25＝3 币。'],
'lab-2':['让 1 分钟的猫先送灯回来。两只慢猫过桥后，谁再送灯最省时间？','让一只快猫提前去对岸等着。','让 3 分钟的猫送灯。两只快猫先过桥，走得最快的那只先回来。等两只慢猫过桥，留在对岸的快猫就能接灯，省去慢猫的回程。'],
'lab-3':['长方形宽 4、高 8。把长边匀一格给短边，面积会变吗？','算算 4×8 和 5×7 各是多少。','面积多了 3 格。原来是 4×8＝32，现在是 5×7＝35。两条边一加一减，周长仍是 24。'],
'lab-4':['我连开三箱都是沙丁鱼，就能断定收购价太高吗？','连开三箱沙丁鱼的概率是多少？','还不能。每箱开出沙丁鱼的机会是一半，连续三箱就是 1/2×1/2×1/2＝1/8。长期报价要看三种鱼的售价和出现概率。'],
'lab-5':['船从 2 退到 1，又回到 2。刚才那次后退会让胜率变低吗？','船碰到过终点吗？下次抛币会受上次影响吗？','不会。小船没碰到 0 或 5，游戏也不限步数。现在仍在第 2 格，下一次抛币的机会和刚出发时一样。'],
'lab-6':['今天借 2 币，明天鱼价涨了或跌了，各要还多少？','借款有没有利息？','涨跌都只还 2 币，因为利率是零。现金填 −2，两种情况下都少 2 币，金额差距不变。'],
'lab-7':['第 4 天亏了 2 币，为什么还值得继续摆摊？','比较一下只摆第 3 天和连摆第 3 到 5 天。','因为后一天多赚的能补回这笔亏损。只摆第 3 天赚 5 币，连摆到第 5 天赚 5−2＋4＝7 币。连续摆摊不能跳过第 4 天，算上亏损仍多赚 2 币。']
};

// A short optional reply to the kitten. Each misconception has its own hint.
// Correct reply, plausible alternative, specific feedback when reconsidering.
window.CatMentorChoices={
 'trade-0':['红鲷鱼，4 条共卖 24 币','黄金鱼，单价最高','1 条黄金鱼卖 16 币。4 条红鲷鱼，每条卖 6 币，加起来呢？'],
 'trade-1':['普通鱼也可能亮灯','只有黄金鱼才会亮灯','沙丁鱼有 10% 的机会让灯亮。50 箱沙丁鱼平均会亮几箱？'],
 'trade-2':['两箱都有黄金鱼','只有第二箱有黄金鱼','只有第二箱开出黄金鱼，第一箱不会算它。两箱各算一次的是什么情况？'],
 'trade-3':['第二网不满意还能再捞','多捞一网就能多带走一条鱼','留鱼就要收网。两次机会能让你多带一条鱼，还是多挑一次？'],
 'trade-4':['不能，第四拍已经离开了','能，第二拍经过鱼网','鱼网在第 8 格。再走完最后两拍，收网时船在哪里？'],
 'trade-5':['4 条，每拍都有两个方向','3 条，上下和下上算同一条','上下和下上虽然终点相同，第三拍到的是同一格吗？'],
 'trade-6':['超过一半，退一步也能赢','只有一半，下一拍就定胜负','往下只到第 3 格，还没碰到第 0 格。再往上走两步呢？'],
 'trade-7':['上格算六成，下格算四成','上格、下格各算一半','有两个方向，机会就一样大吗？看看题目里往上的概率。'],
 'trade-8':['差距不变，两边都加 2 币','差距会再多 2 币','现金不会随鱼价改变。跌价时，钱袋里新增的 2 币还在吗？'],
 'trade-9':['要买鱼还，跌价后买回更便宜','只要还固定的钱，涨跌都一样','船长要收回一箱鱼。明天花 8 币买回，和花 16 币买回，哪种省钱？'],
 'trade-10':['领 3 币，奖金固定','领 5 币，正好超过门槛 5 币','15 币决定响不响铃。响铃后领多少钱，要看票上哪一项？'],
 'trade-11':['要卖空鱼，抵消券多付的钱','要再买鱼，涨时才能拿得更多','看涨券已经让涨价时多赚 6 币。再买鱼会缩小差距，还是拉大差距？'],
 'trade-12':['平均每箱多 0.2 币','每一箱都多 2 币','涨价的只有黄金鱼。十箱里有几箱能多卖 2 币？'],
 'trade-13':['每 100 箱里，平均各亮 7 箱','黄金鱼亮灯的箱数是沙丁鱼的 7 倍','黄金鱼亮灯率高，但箱数和沙丁鱼一样多吗？'],
 'trade-14':['另一箱不能有黄金鱼','只要一箱是红鲷鱼就行','左边开出红鲷鱼，右边开出黄金鱼。按只拿贵的那条的规则，你该拿哪条？'],
 'trade-15':['再捞一网的平均收入提高了','捞鱼一直免费，继续捞的价值没变','捞鱼免费说的是成本。多一条黄金鱼，卖鱼的收入会变吗？'],
 'trade-16':['会，每条航线算了两遍','不会，交换爪印就是另一条路','把左右爪印擦掉，只看哪两拍向下。两条路还能分开吗？'],
 'trade-17':['第 10 格，在铃铛上方两格','第 2 格，把 6 从 8 里减掉','要翻转的是碰铃后的移动方向。先算 8 到 6 走了几格，再从 8 往上走同样远。'],
 'trade-18':['翻转航道，赢和输也会互换','翻转后，两人仍然都要去第 5 格','翻过来后，第 3 格变成第 2 格。原来的第 5 格会变成第几格？'],
 'trade-19':['从 3 到 4，胜率提高得更多','每上移一格，胜率都提高同样多','上移的船少，下移的船多。要让平均胜率不变，哪边每艘船的胜率要变得更多？'],
 'trade-20':['要分别用明天的 16 币和 8 币算','用今天的 11 币算就够了','11 币是今天买鱼的价格。券要到明天才结算，明天有哪两种鱼价？'],
 'trade-21':['一样，都留 12 币','不一样，跌价时只留 6 币','跌价时买回鱼只花 6 币。买回后，还要留下多少钱才能和保底券付得一样多？'],
 'trade-22':['够用，铃响的情况没变','不够，换了敲铃线就要重新搭配','把线从 22 挪到 24，15 和 25 这两个价格有哪个换了边？'],
 'trade-23':['涨时多赚，补上券少付的 3 币','跌时再多赚 3 币','跌价时看跌券已经补了 3 币。要让两边一样多，哪边还少 3 币？'],
 'lab-2':['提前留在对岸的快猫','慢猫里走得快的那只','慢猫里较快的也得走 8 分钟。要是让 3 分钟的猫在对岸等着呢？'],
 'lab-3':['面积多 3 格，周长不变','周长不变，面积也不变','两次的长加宽都是 12。长乘宽也一样吗？'],
 'lab-4':['要算三种鱼的长期平均售价','三箱就能代表长期收入','就算原来的报价正好回本，也可能连续开出便宜鱼。想想这种情况有多常见。'],
 'lab-5':['回到第 2 格，胜率不变','刚才退过一步，胜率会降低','如果遮住刚才两次抛币的记录，眼前的局面和开局有区别吗？'],
 'lab-6':['涨跌都还 2 币','鱼价跌了就少还','借的是币。鱼价会变，借款金额也会跟着变吗？'],
 'lab-7':['连着摆，中间亏了也能赚更多','第 4 天不摆，直接跳到第 5 天','题目要求连续营业。跳过一天就成了两段，能把当天的亏损一起算进去吗？']
};


;
Object.assign(window.CatLensRows??={}, {
'1-1':["bars","面试前的练习次数示例","剩下两轮，哪两类各练一次就够了？","13","定价已经练过。剩下两轮练统计和算法，先练哪种都行。",["统计","0","这一栏还空着，需要补一轮"],["定价","2","已经练过，再练也不会增加练过的题型"],["算法","0","没有练习记录，也要留一轮"]],
'1-2':["path","把解法讲给同伴听","哪两步能看出同伴有没有听懂？","34","让同伴按你讲的步骤做一遍。他卡在哪儿，你就补讲哪一步。",["读懂","看答案","熟悉答案还不能说明讲得清楚"],["复述","自己讲","独自复述还缺同伴的反馈"],["让他做","照着算","能照着算下来才说明交代得清"],["追问","同伴提问","追问会让跳过的步骤显出来"]],
'1-3':["bars","两步后的坐标，码头为零","哪些路线能把小猫送回码头？","23","每步独立，向左向右各占一半。4 条路里，「左右」和「右左」能回来，所以是 2/4＝1/2。",["左左","−2","两次都向左，离码头两格"],["左右","0","先减一再加一，回到零"],["右左","0","先加一再减一，也回到码头"],["右右","2","连续右行，两步没有抵消"]],
'1-4':["share","听船长报告前的四种结果","听到「至少一次正面」后，哪些结果还可能发生？","123","船长只排除了反反。剩下3种结果机会一样，正正占其中1种，所以是1/3。",["正正","25%","两次正面当然满足至少一次"],["正反","25%","第一次已是正面，保留"],["反正","25%","第二次正面，与正反分开计"],["反反","25%","一个正面也没有，排除"]],
'1-5':["bars","已知甲准时，乙准时的概率","两船各有一半机会准时。什么时候能直接算50%×50%？","2","只有知道甲准时后，乙准时的机会还是50%，两船都准时的概率才是25%。",["总错开","0%","甲准时便排除乙准时"],["互不影响","50%","乙仍有一半机会，机会没变"],["同步到","100%","甲准时已保证乙准时，不用再乘一半"]],
'2-1':["bars","甲下船后，每只猫能分几枚？","甲给谁 1 枚金币，就能拿到它的票？","24","丙和戊下轮都拿不到钱。各给 1 枚，加上甲自己的票，正好 3 票。",["乙","29","乙接任可拿29枚，一枚不够"],["丙","0","从零变一，丙会点头"],["丁","1","丁本来就有一枚，平手会反对"],["戊","0","戊原本空手，一枚能换来支持"]],
'2-2':["bars","排头抢冠后还剩几只对手","轮到哪几支队伍时，第一只猫能放心抢金冠？","135","只剩1只就敢抢，剩2只就都不敢。每多1只，结果就反过来，17只时敢抢。",["一只","0","没有对手，金冠稳稳留下"],["两只","1","最后一只一定会再抢"],["三只","2","剩两只谁先动手谁吃亏"],["四只","3","剩下三只里的第一只敢抢"],["十七只","16","对手数为偶数，没人敢先抢"]],
'2-3':["path","过桥和送灯，一共五趟","哪两趟必须把灯从对岸送回来？","24","两只慢猫一起过桥，只花12分钟。两趟送灯花1＋3分钟，全程3＋1＋12＋3＋3＝22分钟。",["首趟","1和3同走","两只快猫先去对岸留接应"],["第二趟","1单走","最快的小猫带灯回出发地"],["第三趟","8和12同走","两只慢猫共用十二分钟过桥"],["第四趟","3单走","对岸留着的快猫把灯送回"],["末趟","1和3同走","最后两只过桥，无需再返"]],
'2-4':["rack","排除五月后，哪些日期还可能？","乙知道几号就够了。哪些日子只在一个月里出现？","234","1日还有两种可能，先排除。3月还剩两天，4月只剩4日，所以只有4月能让甲确定日期。",["一号","三月或四月","两个月都能找到一号"],["二号","三月","五月排除后，二号只剩三月"],["三号","三月","另一个三号随五月一起划掉"],["四号","四月","五月不在，四号只能落在四月"]],
'2-5':["bars","蓝票比白票多几张？","拿走哪两种组合，会改变剩下的蓝白票数之差？","13","一蓝一白一起拿走，蓝票还是多4张。剩下的两张配一对，蓝票正好多2对。",["蓝蓝","2","取走两蓝，剩余差额减二"],["蓝白","0","各取一张，差额原样保留"],["白白","−2","取走两白，剩余差额加二"]],
'2-6':["path","乙香只点一头还能烧多久？","什么时候点着乙香的另一头？","2","甲烧完用了24分钟。这时乙还够单头烧24分钟，两头一起烧只要12分钟。",["刚点火","余48分钟","乙先点一头，双头的是甲"],["过24分钟","余24分钟","甲刚好耗尽，现在点乙另一端"],["过36分钟","余0分钟","此时乙也已经烧尽了"]],
'2-7':["fork","从五颗中拿两颗对两颗","哪些结果还要再称一次才能找出重珠？","13","先找出偏重的那组 5 颗。再称 2 对 2，平衡就选剩下那颗，否则再比重盘里的 2 颗。",["左重","剩2颗","左盘两颗仍需一对一"],["平衡","剩1颗","没有上秤的那颗就是重珠"],["右重","剩2颗","知道重珠在右盘，还得分出哪颗"]],
'2-8':["bars","137!里有多少个因子5？","每个5的倍数都算过一次，哪些数还要再算？","23","25的倍数多含一个5，125再多含一个5。末尾有27＋5＋1＝33个零。",["5的倍数","27","这27个数都已算过一次"],["25的倍数","5","这5个数各有第二个因子5"],["125的倍数","1","125有第三个因子5，还要算一次"],["625的倍数","0","625比137大，这一层不用再加"]],
'2-9':["bars","已经知道有几艘船比它快？","哪些船还有可能挤进总榜前三？","124","已经输给3艘就进不了前三。加上没列出的A2和B1，共有5艘能争剩下2个位置。",["A3","2","只有A1和A2必定更快"],["B2","2","前面确定有A1和B1"],["B3","3","A1加本组前两艘已占三席"],["C1","2","冠军赛里只落后A1和B1"],["D1","3","四组冠军里它已是第四"]],
'2-10':["path","读数越来越接近L","哪两个读数在取极限时都能换成L？","23","这一轮和下一轮都趋近3/2，所以x^(3/2)＝3/2。两边取2/3次方就能求出x。",["起始底数","x","底数固定，并不随轮次取极限"],["本轮","aₙ","题目已给整串读数收敛"],["下轮","x^(aₙ)","这是下一读数，也趋近同一个值"]],
'2-11':["bars","删掉两个黑角后的格数","31根木条各占一黑一白，哪种颜色不够？","1","两个对角格走6步就能到，颜色相同。挖掉后黑白各剩30和32格，放不满31根。",["黑格","30","每根要一黑，少了一格"],["白格","32","白格多一格也不能顶替黑格"],["每色需求","31","这是木条决定的需求基准"]],
'2-12':["rack","哪些骰面要写两遍","哪些数字若只写一次，会有日期摆不出？","123","要摆11和22，两枚骰子都要有1和2。若只写一个0，另一枚得用8个面才能摆完01到09。",["数字零","01到09","没有第二个零，个位选择不够"],["数字一","11","摆十一日需要两个一"],["数字二","22","二十二日的两位都得是二"],["数字三","30和31","三十三日不存在，三只需一面"],["数字六","可倒作九","一面两用，六和九都不必重复"]],
'2-13':["fork","暂设港口在右边","哪两种问法一定会得到「左边」？","23","无论先问谁，都有一只海鸥把方向说反了。听到往左，就该往右走。",["直问真鸥","直接指路","它会照实指向右边"],["真鸥转述","同伴是假鸥","它如实说出假鸥指的左边"],["假鸥转述","同伴是真鸥","它会把正确的右边说成左边"]],
'2-14':["path","箱子过河时的锁","哪几趟送到后，收到箱子的猫能摘下一把锁？","23","先由甲上锁，再由乙加锁寄回。甲摘掉自己的锁再寄给乙，乙就能开箱了。",["甲寄乙","只有甲锁","乙手中的钥匙打不开甲锁"],["乙寄甲","甲锁和乙锁","甲摘下甲锁，还有乙锁保护"],["甲再寄乙","只有乙锁","乙摘掉自己的锁就能开箱"]],
'2-15':["bars","每次摸完，红螺数变了多少？","哪些摸法使红螺数原封不动？","23","一次最多减2枚，也可能不变。红螺从13枚开始，始终是奇数，最后只能剩1枚红螺。",["两红","−2","两红换白，数量改变但奇偶不变"],["两白","0","换回白螺，全程没碰红螺"],["一红一白","0","拿出的那枚红螺又补回来了"]],
'2-16':["rack","开关的使用记录","哪个开关管的灯已经灭了，摸起来还热？","1","甲开过很久又刚刚关掉。乙还亮着，丙从没开过，所以只有甲符合。",["甲","开久再关","刚刚熄灭，还保留了温度"],["乙","刚刚打开","现在仍亮，不符合熄灭"],["丙","一直关闭","从未加热，灯还凉着"]],
'2-17':["loop","五只猫按报数顺序围坐","第一只把7告诉第二只。谁报数时会用到这个7？","12","同一个数在前一只这里加，下一只那里减。全加起来只剩工资，105÷5＝21币。",["第一只","11","自己挑的七，在这里加进去"],["第二只","29","左邻递来的七在这里扣回"],["第三只","17","这里接收的是第二只选的数"],["第四只","33","只用自己和第三只选的数"],["第五只","15","给第一只传数，不接它的七"]],
'2-18':["bars","举例，取9枚，其中3枚鱼面朝上","哪两栏相等，能说明小堆翻面后跟大堆一样多？","23","小堆有3枚鱼面，另外6枚翻过来就成了鱼面。大堆里也正好剩9−3＝6枚鱼面。",["小堆鱼面","3","翻后这三枚恰好变成背面"],["小堆背面","6","这六枚翻过来就是新鱼面"],["大堆鱼面","6","原有九枚减去拿走的三枚"]],
'2-19':["rack","三筐标签全错","从标「混装」的筐摸到虾。哪两筐实际只装一种海鲜？","13","写着「混装」的全是虾。写着「蟹」的不能全是蟹，只能混装。最后一筐全是蟹。",["混装签","摸出虾","标签错了，既有虾就只能全虾"],["蟹签","不能全蟹","全虾已占用，这一筐只能混装"],["虾签","不能全虾","另两筐确定后，它只能全蟹"]],
'2-20':["line","每关一次灯，能确认来过几只猫？","最少关几次灯才能确认大家都来过？","4","每关一次灯，就知道又有一只新猫来过。关7次灯，再算上阿橘自己，就满8只了。",["四次","5","已确认四只伙伴，另有三只未确认"],["五次","6","阿橘加五只伙伴，还差两只"],["六次","7","第七只伙伴可能还没来"],["七次","8","七次信号来自七只不同的伙伴"]],
'2-21':["bars","换一张牌，整堆有多少点？","哪张牌能让这堆正好占总点数的四分之一？","3","全部牌有8×17＝136点。每堆要34点，手里有2＋5＋12＝19点，还差15点。",["补13","32","这堆比平均数还少两点"],["补14","33","离三十四点只差一点"],["补15","34","十五配二，十二配五，正好两对"],["补16","35","多出一点，别堆就得少拿"]],
'2-22':["bars","两个号码相加是13，平方和呢？","哪一组的平方和刚好是少掉的97？","2","丢掉的两个号码相加是13，平方和是650−553＝97。4＋9＝13，4²＋9²也正好是97。",["三与十","109","九加一百，超过缺口"],["四与九","97","十六加八十一，两条条件都满足"],["五与八","89","和虽对，平方和却少八"],["六与七","85","两数太接近，平方和偏小"]],
'2-23':["bars","和全是真币相比，差了多少克？","全真应重216克。哪种假设能称出211克？","2","实际轻了216−211＝5克。每枚轻1克，就有5枚假币，只有第5袋拿了5枚。",["第4袋轻","−4","只少四克，会称出212克"],["第5袋轻","−5","取五枚，各轻一克，正好少五克"],["第5袋重","5","份数对了，但重量会往上偏"]],
'2-24':["line","两个浮标最多能查的档数","给你这些测试次数，哪些够查完36档？","34","每次比上次少往上跳一档。7＋6＋…＋1＝28，再加8才够36档，所以至少要试8次。",["六次","21","六加到一，只覆盖二十一档"],["七次","28","再多七档仍有八档查不到"],["八次","36","顶端刚好碰到第三十六档"],["九次","45","有富余，能完成但并非最少"]],
'2-25':["bars","五种颜色各拿几面旗，按顺序看五个数字","哪些取法已经出现三面同色？","23","每种都拿2面，一共10面，还是没有3面同色。再拿1面，就一定有了。",["22222","10","每色两面，仍未凑满三面"],["32221","10","第一色已有三面，十面也可能凑齐"],["32222","11","最后一面把第一色推到了三面"]],
'2-26':["line","两只猫编号和大于8才碰杯","哪两只猫的次数相同？","23","4号碰5到8号，5号碰4、6、7、8号，都是4次。9只猫的记录就有8种不同的数。",["三号","3","只碰六七八，记录比下一只少一"],["四号","4","五六七八都能碰"],["五号","4","四到八去掉自己，也剩四只"],["六号","5","三到八去掉自己，仍有五只"]],
'2-27':["fork","假设甲认识乙、丙、丁","哪些情况下，甲能再找两只猫，凑成彼此都认识的三只？","23","只要有一对认识，加上甲就有三只互相认识。要是一对也没有，乙丙丁就彼此都不认识。",["无熟人","零对","甲虽认识它们，它们互相却不认识"],["仅乙丙熟","一对","捎上甲，乙丙甲彼此都认识"],["全部认识","三对","任取一对与甲都能凑齐"]],
'2-28':["rack","五点分别在四角和中心","哪些连线最短？","14","中心到角有3√2米，角与角之间更远。这种摆法下，找不到距离小于3√2米的两点。",["中心到左上","3√2米","横纵各差三米，正好最短"],["左上到右上","6米","沿整条边，比半条对角线长"],["左上到右下","6√2米","跨两个小方格的对角线"],["中心到右下","3√2米","旋转半圈，距离和左上相同"]],
'2-29':["bars","按每枚10克算，各袋差多少克？","哪两袋的单枚重量比十克高？","14","4袋分别多1克、少3克、不差、多27克。各自除以枚数，单枚重11、9、10、11克。",["取一枚","1","一枚多一克，单枚十一克"],["取三枚","−3","三枚少三克，单枚九克"],["取九枚","0","整袋无差额，单枚恰好十克"],["取27枚","27","27枚合计多27克"]],
'2-30':["rack","队尾报红，倒数第二只看前方","倒数第二只看到前面有几盏红灯时，自己也该报红？","13","队尾报红，说明它眼前的红灯总数是奇数。倒数第二只若看见偶数盏，自己就一定是红灯。",["情景甲","四盏","四再添一，才符合奇数"],["情景乙","五盏","五已经是奇数，不该再补红"],["情景丙","六盏","六是偶数，缺的那盏得是红色"]],
'2-31':["line","墨点下的数字与各位之和","填什么能让各位数字的和被9整除？","3","看得见的数字加起来是4＋7＋2＝13。能凑到的9的倍数只有18，所以填18−13＝5。",["填三","16","比最近的九的倍数少二"],["填四","17","离十八还差一"],["填五","18","十八正好是两个九"],["填六","19","已经越过十八，多了一"]],
'2-32':["bars","红绿相遇，各色水母数的变化","哪两色之间的数量差原封不动？","12","红绿都少1只，蓝多2只。每次两种颜色的数量差要么不变，要么变3，所以差2永远变不到0。",["红","−1","参与相遇，和绿一起减少一只"],["绿","−1","绿也少一，红减绿的差不动"],["蓝","2","蓝多两只，与另两色的差都变了"]],
'2-33':["share","举例，12枚先拆成5枚和7枚","哪些金币对在这一步第一次分开，能得分？","2","左边选1枚，右边选1枚，有5×7＝35对。以后再拆开另外31对，一共66分。",["五枚内部","10","这十对仍在同一堆"],["两堆之间","35","五种配七种，正是本次得分"],["七枚内部","21","七选二的这些对留给后面拆"]],
'2-34':["line","海苔饼掰开次数与总块数","掰了几次后，手里已经至少有5块饼？","34","一次只掰一块，饼就多1块。开始有1块，要变成35块，得掰35−1＝34次。",["掰两次","3","只有三块，离五条差两块"],["掰三次","4","还得至少再分开一块"],["掰四次","5","沿行掰，正好可以得到五条"],["掰五次","6","块数已过五，但不保证形状"]],
'2-35':["loop","从每座岛出发，到下一岛油量变多少？","哪些岛空箱起航能走过第一段？","24","从2号岛出发，走完第一段只剩1升，下一段不够。从4号岛出发依次剩6、4、1、2、0升。",["一号","−3升","空箱少三升，第一段就搁浅"],["二号","＋1升","首段能走，抵达三号剩一升"],["三号","−2升","要先有两升存油才行"],["四号","＋6升","开局攒下六升，后面有余量"],["五号","−2升","去一号前净亏两升"]],
'2-36':["path","假设√2能写成最简分数","到哪一步才知道分子、分母都能被2整除？","4","奇数的平方还是奇数。a²和b²都是偶数，所以a和b都能除以2，跟最简分数的假设矛盾。",["设分数","√2＝a/b","刚设最简，矛盾尚未出现"],["平方","a²＝2b²","这里只看出分子为偶"],["改写","a＝2k","分母是否为偶还没确定"],["代回","b²＝2k²","分母也为偶，两边都能除二"]],
'2-37':["rack","举例，五顶帽子的数字和是13","哪只猫猜对了自己帽子的颜色？","4","13除以5余3，只有3号想凑的余数跟实际一样。它缺的那个数字，就是自己的帽色。",["零号","余0","十三不是五的整倍数"],["一号","余1","余一对应十一而非十三"],["二号","余2","比真实余数小一"],["三号","余3","两组五还剩三，三号猜中"],["四号","余4","若补成四就比真余数多一"]],
'2-38':["bars","让各船员支持甲所需的最少金币","甲还缺两票，给谁金币最省？","24","丙和戊下轮都拿不到钱。各给1枚，两只就会投赞成票，甲能留下40−2＝38枚。",["乙","40","下轮乙拿三十九，争取它太贵"],["丙","1","若甲离开，丙本来拿不到钱"],["丁","2","丁下轮已有一枚，还得多给一枚"],["戊","1","下轮为零，一枚就能打动戊"]],
'2-39':["rack","两次称量都是左盘重","哪些异常能使两次称量都向左盘倾斜？","125","A或B偏重，或者F偏轻，两次都会左重。再比A和B，如果一样重，就是F轻。",["A偏重","左、左","两次都在左盘，能连续压低左侧"],["B偏重","左、左","位置与A相同，暂时无法区分"],["C偏重","左、右","第二次会让右盘变重"],["E偏轻","右、左","第二次反而减轻左盘"],["F偏轻","右、右","两次都减轻右盘，左侧显得更重"]],
'2-40':["bars","冠军赛后，各组还需加赛的船数","哪些组还有船要参加最后一场加赛？","123","已经输给3艘船的不用再比。A1已经夺冠，还要比的是A2、A3、B1、B2、C1。",["A组","2","A1夺冠，还需比较A2和A3"],["B组","2","只落后一个组冠军，留B1和B2"],["C组","1","已有两艘更快，只有C1能争第三"],["D组","0","连D1都输给三艘船"],["E组","0","本组最快也已落后四艘"]],
'2-41':["share","示例，十八对里有六对混色","翻出哪些组合时，会有人得分？","13","每对混色票都拿走1金1银。剩下的两种票一样多，最后一定平局，拿不到奖金。",["双金","6","余下十二张金票组成六个得分对"],["混色","6","各带走一金一银，双方都不加分"],["双银","6","余下十二张银票也给摊主六分"]],
'2-42':["share","假设深色较少，各层有几块深色方块？","每个方块有8格。哪些层各有32个深色格？","13","13个深色方块有13×8＝104格。每根梁要占2个深色格，最多52根，能不能摆下还得另看。",["底层","4","四个小立方体恰有三十二格"],["中层","5","中层颜色对调，数出四十格"],["顶层","4","再次对调，格数回到三十二"]],
'2-43':["rack","四个开关之前是怎么用的？","如果进门时灯泡是热的，可能是哪个开关管的？","12","甲和乙都开过很久，灯泡来得及变热。甲还开着，乙刚关掉，看亮不亮就能分清。",["甲","长期开着","一直通电，有足够时间升温"],["乙","久开刚关","刚灭还没来得及冷却"],["丙","刚打开","灯光已有，温度还没跟上"],["丁","从未开过","既没有光，也没产生热"]],
'2-44':["loop","甲乙丙丁戊依次向右传数","乙选的整数会在哪两只猫的报数中一加一减？","23","每只猫都加上自己选的数，减去左边传来的数。五只猫的结果一加，就只剩工资了。",["甲","传给乙","甲传的是甲自己选的数"],["乙","传给丙","乙把自选数加到日薪上"],["丙","传给丁","丙收到乙的数，再把它减掉"],["丁","传给戊","丁扣的是丙传来的数"],["戊","传给甲","戊接收丁的数，与乙不相邻"]],
'2-45':["loop","绕钟面一圈，依次看四段弧","切去两端各二十六点后，哪两段合成中间一块？","24","12和1挨着。11＋12＋1＋2＝26，是另一端。中间剩下3、4、9、10，加起来也是26。",["顶弧","11、12、1、2","跨过十二点，一整端恰好二十六"],["右弧","3、4","两数合七，留在中间"],["底弧","5、6、7、8","题目已给这是切掉的一端"],["左弧","9、10","两数合十九，正好补上右弧"]],
'2-46':["rack","二十六只猫的握手记录","对船长以外的一只猫，哪些记录根本不可能？","14","每只猫至少和船长握过手，最多和25只猫握手。26只猫只能填1到25，肯定有重复。",["完全没握","零次","船长跟每一只都握过"],["只握船长","一次","其余伙伴都不握也符合规则"],["握遍同伴","二十五次","可以和除自己外的每只握一次"],["再多一次","二十六次","不能握自己，也不许同一对再握"]],
'2-47':["bars","边长2米，离方格中心有多远？","把灯放在格心，半径1.43米能照到哪些点？","12","中心到最远的角只有√2米，灯能照亮整格。51个点放入25格，至少一格有3个点。",["边中点","1","半边长只有一米，在光圈内"],["方格角","1.414","角最远，也略小于灯的半径"],["隔壁格心","2","相距一整条边，光圈还够不着"]],
'2-48':["line","秤最多能显示多少种重量？","取多少枚时，连243种不同的读数都不可能有？","12","取N枚，重量从9N到11N克，最多有2N＋1种。要区分243种情况，至少得取121枚。",["取119","239","读数比组合少四种"],["取120","241","再添一枚也仍差两种"],["取121","243","数量过关，还要用三进制分配"]],
'2-49':["fork","总和除以 3 余 1，另 13 顶的和除以 3 余 2","补上哪种帽色，总和才能除以3余1？","3","已知的余数是 2。蓝帽记作 2，加起来是 4，除以 3 正好余 1。",["红帽","色码0","二加零，余数仍是二"],["白帽","色码1","二加一刚好被三整除"],["蓝帽","色码2","二加二等于四，除三余一"]],
'2-50':["line","举例，四座岛绕一圈的油量记录","从哪段结束的地方出发，之后的油量就不会低于0？","3","第2段末尾油量最低。改从这里的3号岛出发，油量依次是4、3、2、0升，够跑一圈。",["出发","0","从这里出发，第一段就亏油"],["一段末","−1","下一段还要减少两升"],["二段末","−3","以它为基准，其他点都不低于零"],["三段末","1","最高点之后油量会立即下降"],["四段末","0","又回到原点，仍要面对负余额"]],
'2-51':["bars","两局各有多少红螺？再看两个例子","哪些局最后一定留下红螺？","23","红螺数每次减2枚或不变。开始时有奇数枚就剩红螺，偶数枚就剩白螺。",["第一局","16","偶数不可能变成一，末枚是白"],["第二局","15","少一枚变奇数，末枚改成红"],["对照甲","17","加一枚也变奇数，仍留红"],["对照乙","14","少两枚没改奇偶，最后留白"]],
'2-52':["rack","三张标签都贴错了","哪一筐能保证只摸一只就确定本筐全部内容？","2","写着「混装」的那筐只有一种海鲜，摸到什么就全是什么。再排除另外两张错标签就行。",["全虾签","全蟹或混装","摸到蟹也分不清这两种"],["混装签","全虾或全蟹","只有两种纯筐，摸一次就能区分"],["全蟹签","全虾或混装","若摸出虾，两种内容都说得通"]],
'2-53':["line","从个位起，一加一减算62□731","填什么数能让结果是11的倍数？","2","用x表示空格，算出1−3＋7−x＋2−6＝1−x。只有填1，结果才是0，能被11整除。",["填零","1","相差一，还不是十一的倍数"],["填一","0","两组数位之和打平，零也合格"],["填二","−1","向负数多跨了一步"],["填三","−2","负二不是十一的整数倍"]],
'2-54':["line","逐层堆冰时的累计块数","想知道第3层多了几块冰，得比较哪两个总数？","23","第3层多了14−5＝9块。检查公式也一样，先看空库是不是0，再看第n层是不是多了n²块。",["一层","1","从这一层起算会连第二层也算入"],["两层","5","这是添加第三层之前的总量"],["三层","14","刚加完第三层，取它减去前一项"],["四层","30","多含第四层的十六块"]],
'2-55':["share","2号提案时，60枚金币怎么分？","哪几只猫在这次分配中各拿到1枚金币？","2345","这4只在2号的方案里各有1枚。1号想省钱，就给原来拿0的3、5、7、9、11号各1枚。",["二号","56","二号是提案者，留下绝大部分"],["四号","1","三号提案时拿零，二号用一枚争取"],["六号","1","六号也是这轮的一枚票"],["八号","1","八号从零升到一会点头"],["十号","1","十号拿一枚，凑够第五票"]],
'2-56':["path","先烧甲两头、乙一头","要在第30分钟鸣笛，哪两步要给乙点火？","12","甲两头烧，20分钟烧完。乙还剩单头能烧20分钟的量，这时点另一端，再过10分钟就鸣笛。",["起始","甲两端点火","同时点乙的一头，先走二十分钟"],["甲烧完","乙余一半量","此时点乙另一端，剩余时间减半"],["乙烧完","鸣笛","两根都已耗尽，不能再点火"]],
'2-57':["fork","第一次称，天平会怎么动？","哪些结果一出现，就能断定异常珠在秤上？","13","后3次最多分出27种结果。每组的可能数都是偶数，最多26种，所以两盘和盘外各至多放13颗。",["左重","左重珠或右轻珠","只有秤上有异常，左盘才会沉"],["平衡","秤外轻或重","两盘全正常，候选都在秤外"],["右重","右重珠或左轻珠","右边下沉也把秤外全部排除"]],
'2-58':["path","举例，6只猫的总日薪120，另加6","哪步刚好算出大家的总日薪？","2","纸条上的126多算了6，先减回去。剩120才是总日薪，平均每只120÷6＝20币。",["纸条回港","126","这是含六币暗数的合计"],["扣回暗数","120","减掉原先多写的一笔，正好六份"],["平分六份","20","已经换成平均值，不再是总薪"]],
'2-59':["bars","举例，拿出的硬币里有5枚正面朝上","哪种取法全部翻面后能留下八枚正面，和大堆一样？","2","小堆有几枚背面，翻后就有几枚正面。要和大堆剩下的13−5枚一样，小堆就得拿13枚。",["取十二枚","7","背面七枚，翻后比大堆少一"],["取十三枚","8","八枚背面一翻，刚好与大堆打平"],["取十四枚","9","原有九枚背面，翻后反倒多一"]],
'2-60':["path","同一只普通猫四次进塔","哪次必须拨动开关，才能只给阿橘留一次信号？","2","第一次见灯灭才用掉机会。亮着时先等，用完不再碰，九个信号就来自九只猫。",["初次","灯亮","灯已亮，还得保留自己的机会"],["再来","灯灭","首次遇见灭灯，现在点亮报到"],["第三次","灯亮","阿橘还没关灯，别替它关"],["第四次","灯灭","已经报过到，再开会被重复记数"]],
'2-61':["rack","比较两种缺号，2和5或3和4","哪些量对这两组缺号完全相同？","123","2＋5和3＋4都是7，平方和却是29和25。记下号码和与平方和就能区分这两组。",["个数","2与2","无论哪组都缺两个号"],["总和","7与7","二加五和三加四同样是七"],["平均","3.5与3.5","总和与个数相同，平均也相同"],["平方和","29与25","差四，正是区分两组的线索"]],
'2-62':["bars","每袋各取几枚贝壳？","哪些袋子无论轻重都不会改变总偏差除以三的余数？","2345","后4袋取的枚数都能被3整除，只有第1袋会影响余数。扣掉它的偏差再除以3，就能接着算。",["一袋","1","单枚偏差正负一都会改变余数"],["二袋","3","三枚一起偏，变化量整除三"],["三袋","9","九枚相当于三个三枚组"],["四袋","27","二十七乘任意整克偏差仍含三"],["五袋","81","八十一是三的四次方，不扰动余数"]],
'2-63':["bars","加上阿橘，五盏灯的数字和是多少？","哪个总和符合领航员报出的「除三余一」？","3","领航员看不见自己的灯，不用把它算进去。已知4盏灯加起来是5，补2得7，除以3余1。",["补零","5","五除以三余二，余数偏大"],["补一","6","两个完整的三，余数是零"],["补二","7","七减去两个三正好剩一"]],
'2-64':["rack","第一次把金币拆为a枚与b枚","哪两笔得分能直接套用小堆的公式？","23","第一次拆开得到ab分，再加上左右两堆以后各自的得分。因为a＋b＝n，总分就是n(n−1)/2。",["跨堆","ab","这是第一刀的规则，未借助归纳"],["左堆","a(a−1)/2","左堆比原堆小，可以套假设"],["右堆","b(b−1)/2","右堆继续拆的得分也用同一公式"]],
'2-65':["line","1号猫看到的三个数加起来是7","哪个补数能让总和除以四余一？","3","7加2得到9，除以4正好余1。每只猫都拿自己的编号减去眼前的和，再取除以4的非负余数。",["色码零","7","七除四余三，不归一号"],["色码一","8","整除四，这是零号的目标"],["色码二","9","八加一，恰好对上一号的目标"],["色码三","10","十除四余二，多补了一"]],
'3-1':["rack","对lny＝x·lnx的右边求导","哪两项相加就是x·lnx的导数？","12","x和lnx各求一次导，得到lnx＋1。左边是y′/y，还得乘回y。在x＝2时，y＝4。",["对x求导","1·lnx","前项导数是一，后项照抄"],["对lnx求导","x·(1/x)","前项保留，后项导数正好消去x"],["同时求导","1·(1/x)","乘积法则没有同时求导这一项"]],
'3-2':["rack","观察g(x)＝(lnx)/x","在哪些点上，导数的分子1−lnx严格为负？","34","x大于e时，g(x)一直减小。因为e＜3＜π，所以g(3)＞g(π)，A塔更亮。",["x＝1","ln1＝0","分子等于一，此时还在上升"],["x＝e","lne＝1","分子恰好为零，不算负"],["x＝3","ln3＞1","三大于e，导数已转负"],["x＝π","lnπ＞1","比三更靠右，仍在下降段"]],
'3-3':["line","导数里的符号因子1−x/2","哪些采样点上调一点功率，照明距离还会增加？","12","指数项一直是正的。功率小于2时照得越来越远，超过2反而变近，所以调到2最远。",["功率零","1","起点斜率为正，增大功率有效"],["功率一","0.5","斜率仍正，尚未到顶"],["功率二","0","斜率归零，再加功率反会缩短"],["功率三","−0.5","符号已负，距离正下降"]],
'3-4':["path","回声极限的三张快照","哪几步直接代入零仍是零除以零型？","12","前两次代入都得到0/0。求导两次，每次多乘一个3，最后得到9cos(0)/2＝9/2。",["起始","(1−cos(3x))/x²","余弦在零等于一，分子分母都为零"],["一次后","3sin(3x)/(2x)","正弦在零为零，分母也没摆脱零"],["两次后","9cos(3x)/2","分母变成常数二，可以直接代入"]],
'3-5':["bars","原函数F(x)＝(x−1)eˣ","哪两个读数要按上限减下限来算整段光能？","13","终点读数是0，起点是−1。这段路收集的光能就是0−(−1)＝1。",["下限零","−1","起点函数值要从终点值里扣掉"],["中点近似","−0.824","内部读数不用额外加减"],["上限一","0","一减一等于零，这是终点读数"]],
'3-6':["line","换元u＝1＋x²后的位置","哪两个纵坐标是新积分的上下限？","13","x从0到2，u就从1到5。把2x·dx换成du，积分得到ln5−ln1＝ln5吨。",["x＝0","1","起点不是零，常数一别漏掉"],["x＝1","2","二只是新坐标的中间读数"],["x＝2","5","二先平方再加一，得到新上限"]],
'3-7':["line","冰舱各处的截面积，单位平方米","除了中点，哪两处截面积相等又大于0？","24","x和−x的平方一样，左右面积相等。算出右半边的体积后乘2，得到128/3立方米。",["x＝−2","0","左端收尖，面积为零"],["x＝−1","12","负一平方是一，面积十二"],["x＝0","16","这是中间最宽的一片"],["x＝1","12","与负一处同样大，镜像相配"],["x＝2","0","右端也收尖，被非零条件排除"]],
'3-8':["line","每隔一小时测一次车速，单位千米每小时","如果车速匀速下降，哪个时刻的读数本该是4.5？","2","车速从6降到4，再从4降到3。每小时降得不一样，不能直接用6和3的平均数算路程。",["刚出发","6","出发时是6，已知的起始速度"],["一小时","4","若匀速下降应是4.5，实际算出4"],["两小时","3","这是终点，速度为3"]],
'3-9':["rack","只留下正数，怎样算它们的平均值？","计算保留记录的平均误差，需要哪两个量相除？","12","负数部分没留下，分母也得减半。用1/√(2π)除以1/2，得到√(2/π)。",["正数加权和","1/√(2π)","这是保留下来的加权总量"],["保留的概率","P(Z＞0)＝1/2","分母只数被保留的那一半"],["全体均值","0","正负抵消后的均值不代表留下的部分"]],
'3-10':["bars","读数每秒变化的贡献与合计","哪两项相加才是读数的总变化率？","12","x增加让读数每秒多12，y减少让它每秒少6。两边相加，每秒净增6。",["横向","12","偏导四乘速度三，这项为正"],["纵向","−6","速度是负一，抵消部分横向增长"],["合计","6","这已经是结果，再加会重复计入"]],
'3-11':["line","横条的宽度乘以帆的密度","哪两个高度上，宽度乘密度等于 0？","15","底边的密度是 0，帆尖的宽度是 0。把 y(2−y) 从 0 到 2 积分，帆重 4/3。",["y＝0","0","底边虽宽，密度却为零"],["y＝0.5","0.75","密度 0.5，宽 1.5，相乘得 0.75。"],["y＝1","1","密度和宽度都是 1，乘积最大。"],["y＝1.5","0.75","宽 0.5，密度 1.5，乘积是 0.75。"],["y＝2","0","帆尖处横条宽度归零"]],
'3-12':["rack","从星云亮度拼出薄环的近似总亮度","算一圈薄环的亮度，要乘哪三个量？","123","周长乘厚度约等于环的面积。再乘亮度，算完每一圈加起来，就得到π/2。",["圆周长","2πr","环切开后的长边近似为周长"],["厚度","dr","沿着半径量这一小段宽度"],["亮度","exp(−2r²)","同半径各处的单位面积亮度相同"],["整盘面积","πr²","包含半径以内所有环，会重复计算"]],
'3-13':["bars","代入0.3后各阶项的贡献","哪些项把估计值向上推？","13","代入的是0.3，不是1.3。先减去二次项，再加上三次项，0.3−0.045＋0.009＝0.264。",["一次项","0.3","第一项就是正的输入增量"],["二次项","−0.045","平方再除二，前面还有负号"],["三次项","0.009","立方除三，把估计值往上调一点"]],
'3-14':["path","正弦展开，已保留至三次项","哪一项的绝对值直接给出交错级数余项上界？","3","四次项是0，第一个没用的非零项是五次项。误差不会超过0.2⁵/120。",["一次项","x","已经用于近似，不算遗漏"],["三次项","−x³/6","这是最后保留的一项"],["五次项","x⁵/120","紧跟在三次项后的首个非零项"],["七次项","−x⁷/5040","更晚才出现，不能跳过五次项"]],
'3-15':["line","在x＝3处画切线，比较三处高度","哪个横坐标让切线恰好穿过水平轴？","2","切线每往右走1就升高6。要从高度2降到0，就从3往左走2/6，新估计是8/3。",["x＝7/3","−2","已降到轴下，向左走多了"],["x＝8/3","0","切线到零，原函数仍有1/9的差"],["x＝3","2","起始点比水平轴高两单位"]],
'3-16':["line","总重十二，调整第二块重量后的损失","哪两点离最低点各一单位，且损失相同？","24","损失可以写成3(y−4)²＋96。y＝4时平方项是0，损失最低，这时x＝8。",["y＝2","108","偏离两单位，比最低多十二"],["y＝3","99","少一单位，额外损失三"],["y＝4","96","正好在谷底，没有偏离"],["y＝5","99","多一单位，也多付三"],["y＝6","108","右侧两单位，不是相邻点"]],
'3-17':["line","每隔4ln2分钟读一次温差，单位度","哪两次读数分别是初始温差的一半和四分之一？","23","每过4ln2分钟，温差就减半。从24降到12，再降到6，一共要4ln4分钟。",["起始","24","用作比较的基准，还没开始冷却"],["第一段末","12","温差减半，第一段少十二度"],["第二段末","6","再减半，余下最初的四分之一"],["第三段末","3","此时只剩八分之一，已经更低"]],
'3-18':["line","假设水量为y，净注水速度6−2y","哪些水量下流入仍比流出快？","12","越接近3，水量增加得越慢。水量为3时流进和流出一样多，从空箱开始就会逐渐接近3。",["y＝1","4","流出两单位，流入多四单位"],["y＝2","2","流出四单位，净增仍为正"],["y＝3","0","平衡点，不再净增加"],["y＝4","−2","若高于平衡值，水反而会减少"]],
'3-19':["fork","重根为负二，试三种指针位移","只看初始位置，哪些候选从零刻度起步？","23","t＝0时要从零出发，先排除甲。乙的初速是1，丙是2，所以只有乙符合。",["甲","e^(−2t)","指数在零时等于一，位置不对"],["乙","t·e^(−2t)","前面的t让起点归零，初速也吻合"],["丙","2t·e^(−2t)","起点同样归零，但初速会变成二"]],
'3-20':["rack","试解At·sin(t)，合并y″与y","哪两个项相加后完全抵消？","23","带t的两项正好抵消，只剩2Acos(t)。要和右边的cos(t)一样，A就得取1/2。",["二阶导甲项","2Acos(t)","这个余弦项要留下来匹配外力"],["二阶导乙项","−At·sin(t)","它正是原位移的相反数"],["原位移","At·sin(t)","加回位移，抵消负的正弦项"]],
'3-21':["bars","各候选风向量与航道向量的点积","去掉沿航道的风，剩下哪个向量和航道垂直？","3","(4,−2)和(1,2)点积为0，所以它是横风。用原风减去横风，沿航道的风就是(1,2)。",["原风(5,0)","5","仍有沿航道的成分"],["(1,2)","5","这是航道方向本身，点积为长度平方"],["(4,−2)","0","四加负四为零，正好垂直"],["(0,−2)","−4","指向反向也不等于垂直"]],
'3-22':["rack","以首两列为积木，拼出第三列","哪两块相加能得到(2,3,5)？","12","看前两个坐标就知道，要用2倍第一列和3倍第二列。最后的2＋3也正好是5，第三列能拼出来。",["两倍首列","(2,0,2)","它负责目标中的首坐标二"],["三倍次列","(0,3,3)","它补齐次坐标三与最后的三"],["一倍首列","(1,0,1)","只给一单位首坐标，搭不上目标"]],
'3-23':["bars","三条直线，哪条更接近这些点？","把每个点的误差平方再相加，哪条线的总数最小？","2","斜率为 13/7 时，误差的平方和约为 0.714，比另两条线的 1 和 11 都小。",["a＝1","11","三个点分别差 1、1、3，平方相加得 11。"],["a＝13/7","0.714","平方和是5/7，约为0.714"],["a＝2","1","虽穿过两点，中间点仍差一"]],
'3-24':["share","第二列的长度平方25怎么拆？","哪一块对应沿第一单位向量的投影长度平方？","1","第二列长5，沿第一列投影长4。垂直的部分就长√(25−16)＝3，这也是R的右下角。",["平行部分","16","点积为四，平方是十六"],["余向量横分量","5.76","剩下的横坐标是−2.4，平方为5.76"],["余向量纵分量","3.24","剩下的纵坐标是1.8，平方为3.24"]],
'3-25':["bars","两条对角线分别怎么乘？","计算面积倍率，哪两项先相加再取绝对值？","12","2×1−3×4＝−10。负号表示方向翻转，面积还是扩大10倍，所以新面积是70。",["主对角","2","二乘一，保留正号"],["副对角取负","−12","三乘四，再带上减号"],["行列式","−10","这是相加后的值，负号只说明翻向"]],
'3-26':["line","每轮误差向量的第一分量","哪些轮次结束时第一分量已经至少是初值四倍？","34","两个分量每次都翻倍。第一项从1到8，第二项从−1到−8，所以三轮后是(8,−8)。",["初始","1","基准本身只有一倍"],["一轮","2","只翻了一次，尚未到四倍"],["二轮","4","连续两次翻倍，刚好达标"],["三轮","8","又翻一倍，已超过四倍"]],
'3-27':["line","三台标准化读数之和的方差公式3＋6ρ","哪些候选会算出不可能的负方差？","12","方差不能小于0，所以3＋6ρ≥0。当三个读数相加总是0，ρ就能取到最小值−1/2。",["ρ＝−1","−3","三对协方差拉得太低，方差不能为负"],["ρ＝−0.75","−1.5","代入仍为负，不可能同时成立"],["ρ＝−0.5","0","正好到零，允许总和恒定"],["ρ＝−0.25","1.5","方差为正，未违反非负限制"]],
'3-28':["line","配方后y²的系数9−b²/4","哪些取值仍能保证任意非零偏移都带来正损失？","234","令x＝−by/4，前面的平方项就没了。剩下的系数必须大于0，所以−6＜b＜6，两端不行。",["b＝−6","0","系数为零，可出现非零偏移却零损失"],["b＝−3","6.75","系数正，交叉项为负也没关系"],["b＝0","9","此时两份正平方项直接相加"],["b＝3","6.75","平方之后，与负三同样安全"],["b＝6","0","仍会退化为一个完全平方"]],
'3-29':["path","消去矩阵左下角的六","哪步首次把第二行的首项归零？","3","第二行减去第一行的3倍。左边6−3×2＝0，右边11−3×3＝2。L里记下倍数3。",["原第二行","(6,11)","左下角的六还没动"],["第一行乘三","(6,9)","只是备好待减的一行"],["两行相减","(0,2)","首项消去，次项也要扣掉九"]],
'3-30':["path","下三角两行为(c,0)与(a,b)","哪些等式要用到对角元为正才可直接选定平方根符号？","13","c和b在对角线上，开方时都取正数。先算出c＝2，再算a＝1、b＝3，所以第二行是(1,3)。",["首行自乘","c²＝4","正对角要求c取二而非负二"],["两行相乘","2a＝2","这是一次式，直接解得a为一"],["次行自乘","b²＝9","减去a²后，b只能取正三"]],
'3-31':["rack","设u＝lnx，f＝u^u","要在e²处算出对x的斜率，应把哪三个量相乘？","123","对u求导得到4(1＋ln2)。题目问的是对x求导，还得乘上内层lnx的导数1/e²。",["函数值","4","u为二，二的二次方是四"],["对u的对数导数","1＋ln2","u乘lnu求导，别漏掉一"],["内层导数","1/e²","对x求lnx的导数为倒数"],["内层值","2","用来代入计算，不能再乘一次"]],
'3-32':["path","对指数除以三次幂逐轮求导","当x趋于正无穷，哪些阶段的分母仍趋于正无穷？","123","分母从x³变成3x²、6x，最后只剩6。分子还有指数项，仍会无限增大。",["原式","x³","三次幂仍无限增长"],["一次","3x²","平方项没有摆脱无穷"],["二次","6x","线性项也会继续长大"],["三次","6","分母停在常数，分子继续长大"]],
'3-33':["bars","取三个正数，比较ln(2x)的近似值","哪些采样点上，乘回x³后读数仍小于零？","12","x是正数，乘x³不会改变正负。把原式改写成商，求导后看−x³/3，就知道极限是0。",["x＝0.1","−1.609","两倍输入小于一，对数为负"],["x＝0.25","−0.693","半的自然对数仍在零线下"],["x＝0.5","0","两倍输入恰好是一，对数为零"],["x＝1","0.693","两倍输入超过一，读数为正"]],
'3-34':["rack","检查lnx的原函数xlnx−x","哪两项在求导结果中互相抵消？","23","x ln x 求导会多出 1，所以要减掉 x。把 e 和 1 代入 x ln x−x，相减得 1 克。",["对x求导","lnx","这正是想保留的沙带密度"],["对lnx求导","x·(1/x)","乘积第二项化为正一"],["对负x求导","−1","这项减去多出的那个一"]],
'3-35':["rack","令u＝secθ＋tanθ","哪两项相加就是u的导数？","12","两项都能提取secθ，剩下的就是u。所以u′/u＝secθ，积分就能用ln|u|来算。",["正割项求导","secθ·tanθ","正割的导数带出一份正切"],["正切项求导","sec²θ","正切的导数是正割平方"],["只留正切平方","tan²θ","它比正割平方少一，不能替代"]],
'3-36':["line","两管交叠截面积，单位平方米","哪两个高度的截面积恰为中央截面的四分之三？","24","高度相反，截面一样大。把面积4(9−z²)从0积到3，再乘2，得到144立方米。",["z＝−3","0","到底端，截面已收缩成点"],["z＝−1.5","27","负一点五平方是二点二五，代入得二十七"],["z＝0","36","中间截面最大，拿它作基准"],["z＝1.5","27","同样离中央一点五，面积占四分之三"],["z＝3","0","到上端时两管刚好相切于一点"]],
'3-37':["bars","假设已下雪a小时，代入a²＋a−1","哪两个相邻采样值夹住正根？","23","a＝0.6和0.7时一负一正，根就在中间。解方程得约0.618小时，也就是37分钟。",["a＝0.4","−0.44","下一点仍为负，没夹住根"],["a＝0.6","−0.04","还低于零，紧邻正根左边"],["a＝0.7","0.19","越过零，与前一点异号"],["a＝0.8","0.44","已经连续两次为正"]],
'3-38':["share","半轴积分平方后，四象限的角度份额","两个变量都从零积到正无穷，应取哪一块？","1","两个变量都非负，只占第一象限。角度π/2乘径向积分1/4，得到π/8，再开方就是原积分。",["第一象限","25%","两坐标都非负，角度从零到直角"],["第二象限","25%","横坐标为负，超出原范围"],["第三象限","25%","两个坐标都负，不能计入"],["第四象限","25%","纵坐标为负，不在半轴乘积中"]],
'3-39':["loop","从正实轴逆时针，每步四分之一圈","哪个点具有i的主辐角？","2","i在正实轴逆时针转90度的地方，所以Log(i)＝iπ/2。再乘一个i，指数就变成−π/2。",["正实轴","0","角度零指向一"],["正虚轴","π/2","长度为一向上走，正是i"],["负实轴","π","半圈后指向负一"],["负虚轴","−π/2","向下走到负i，方向相反"]],
'3-40':["line","取两季，实际增长倍数减去简单估算","哪些情形下简单估算严格偏低？","1245","两季时，(1＋x)²减去1＋2x正好是x²。无论涨跌，只要x不为零，实际值就更大。",["负四成","0.16","负增长的平方也为正"],["负两成","0.04","跌幅较小，仍有正差"],["零增长","0","切点处两种算法完全一致"],["正两成","0.04","正负两成在两季时差额相同"],["正四成","0.16","增长率翻倍，差额变成四倍"]],
'3-41':["path","从四米开始做两轮牛顿迭代","哪步的数值才是题目要四舍五入的对象？","3","每次把当前值和17除以它的结果取平均。第二次约得4.123106，第四位是1，保留4.123米。",["初始","4","这是起点，尚未迭代"],["一次","4.125","只做了一轮，还需再平均一次"],["二次","约4.123106","看第四位的一，第三位保持不变"]],
'3-42':["bars","三种方法各走一步的估计值","哪两种方法得到的点在真正的√5右侧？","13","2.5和2.25平方都比5大，2.2平方比5小。这次割线比切线陡，所以向右走得更少。",["二分","2.5","平方六点二五，大于五"],["割线","2.2","平方四点八四，尚在左侧"],["牛顿","2.25","平方五点零六二五，略微偏右"]],
'3-43':["share","平面法向量的长度平方","哪些坐标分量的平方合起来正好占十三份？","12","2²＋3²＋6²＝49，开方得法向量长7。沿垂直方向拉绳最短，绳长35÷7＝5米。",["横向","4","系数二的平方，提供四份"],["纵向","9","系数三的平方，与四合成十三"],["竖向","36","系数六的平方，单项就超过十三"]],
'3-44':["line","鱼群密度的相对变化率y′/y","哪些时刻相对变化率已严格低于负四？","45","相对变化率是−4t，积分得到−2t²。再用初始密度3乘上exp(−2t²)，就是当时的密度。",["t＝0","0","起点暂时没有变化"],["t＝0.5","−2","负二仍在负四上方"],["t＝1","−4","刚到边界，尚未严格低于"],["t＝1.5","−6","每单位密度的下降速度已超过四"],["t＝2","−8","相对变化率比门槛再低四"]],
'3-45':["path","把航线横纵坐标之和记作z","哪步首次出现可以直接识别成(z²)′的左侧？","3","积分得z²＝2x²＋4。z一开始是2，又不可能变成0，所以要取正根。最后减掉x就是y。",["换元","z＝x＋y","先把反复出现的分母收起来"],["求导","z′＝2x/z","只有一次导数，还缺因子二倍z"],["同乘2z","2zz′＝4x","平方的链式求导正好产生左端"],["积分","z²＝2x²＋C","已经积分完，左端不再是导数"]],
'3-46':["rack","方程两边同乘x后","哪两项合在一起恰是乘积xy的导数？","12","x乘y求导，正好得到xy′＋y。所以两边先乘x，再积分。代入y(1)＝2，就能算出常数是2。",["第一项","xy′","保留x，对y求导产生这一项"],["第二项","y","对x求导得一，再乘y"],["右端","3/x","这是合成后的导数所等的值，不是加项"]],
'3-47':["rack","特征根为−1±2i","哪两项都乘上e^(−t)后，能拼出所有实数解？","13","根是−1±2i。实部−1让振幅越来越小，虚部里的2告诉我们要用cos(2t)和sin(2t)。",["余弦","cos(2t)","角频率二，给出复指数的实部"],["半频项","sin(t)","角频率一，与特征根不符"],["正弦","sin(2t)","同频正弦给出独立的另一个实解"]],
'3-48':["line","试恒定偏移c，左侧只剩5c","哪个常数能单独承担右端十五的恒风？","2","偏移不变时，两项导数都是0。剩下5c＝15，所以c＝3。再加上齐次解H(t)，右边仍是15。",["c＝2","10","平衡力小五个单位"],["c＝3","15","五倍偏移恰好抵消恒定外力"],["c＝4","20","超过目标五个单位，无法平衡"]],
'3-49':["bars","试解2t＋b，比较左侧多出的常数4＋5b","哪种修正能让等式右侧只剩10t？","1","单用2t会多出4。让5b＝−4就能抵消这4，得到b＝−4/5。最后别忘了加上H(t)。",["b＝−0.8","0","五乘负零点八，正好抵消四"],["b＝0","4","只写两倍时间，会遗留常数四"],["b＝0.8","8","正号反而使多出的常数翻倍"]],
'3-50':["line","去掉0.6X后，两份剩余信号有多像？","哪两点给出允许精确线性关系时的取值边界？","15","两个信号都有0.6X，所以先有0.36。剩下的完全反向就减0.64，完全相同就加0.64。",["残余−1","−0.28","两份残余完全反向，达到下界"],["残余−0.5","0.04","还有继续反向的空间"],["残余零","0.36","只留下共同因素的贡献"],["残余0.5","0.68","尚未完全同向，仍可提高"],["残余1","1","两份残余重合，信号完全同步"]],
'3-51':["path","上三角方程的回代顺序","哪一步能在不知道β₁时单独定出β₂？","1","先解3β₂＝9，得β₂＝3。再代回2β₁＋3＝7，得β₁＝2。答案按顺序写成(2,3)。",["看下行","3β₂＝9","首项系数为零，一步除三就够"],["看上行","2β₁＋β₂＝7","若不先回代，这里还有两个未知数"],["排回列向量","(β₁,β₂)ᵀ","这一步只是把解按顺序排列"]],
'3-52':["rack","给定设计矩阵后看误差条件","哪些条件合起来正是误差协方差矩阵等于σ²I的含义？","23","方差都相同，所以对角线上都是σ²。不同误差之间不相关，所以其余位置都是0。",["均值","条件均值零","它保证无偏，但不由协方差给出"],["方差","都等于σ²","这正是每个对角元的含义"],["协方差","不同误差间为零","非对角元全部为零"],["分布","必须正态","协方差的形状没有规定分布类型"]],
'3-53':["bars","三向海图沿第一行展开的有符号贡献","哪两列的展开项会改变总和？","12","第一行按正、负、正展开，得到20−4＋0＝16。第三项的系数是0，不用算小行列式。",["第一列","20","二乘十，给出正的主要部分"],["第二列","−4","余子式是四，展开时别漏负号"],["第三列","0","前面的系数为零，整项消失"]],
'3-54':["rack","让更新矩阵作用一次","哪两个非零向量经更新后仍和自己平行？","13","两个分量一样，就看3＋2＝5。两分量互为相反数，就看3−2＝1，大小不变。",["(1,1)","(5,5)","两个分量都变为原先的五倍"],["(1,0)","(3,2)","第二分量从零变二，已经转向"],["(1,−1)","(1,−1)","一正一负抵消部分增幅，向量不变"]],
'3-55':["bars","候选相关系数与矩阵行列式","哪些候选刚好处在允许范围的两个边界？","24","行列式ρ(0.96−ρ)不能小于0，所以ρ在0到0.96之间。题目允许完全线性相关，两端都算。",["ρ＝−0.04","−0.04","已跌到零下，矩阵不再半正定"],["ρ＝0","0","第一个因子为零，正好触到下边界"],["ρ＝0.48","0.2304","两因子都为正，在区间内部"],["ρ＝0.96","0","第二个因子归零，正好到上边界"],["ρ＝1","−0.04","虽未超过一，行列式已经为负"]],
'3-56':["rack","候选式aU＋bV，给出(a,b)","哪些组合既保持单位方差，又让与U的相关系数为负零点八？","13","U的系数决定相关系数，必须取−0.8。还差0.36的方差，用0.6V或−0.6V都行。",["甲","(−0.8,0.6)","系数平方和为一，共享部分为负"],["乙","(0.8,−0.6)","方差合格，但与U变成正相关"],["丙","(−0.8,−0.6)","独立项反号，仍贡献零点三六方差"],["丁","(−0.8,0.2)","平方和只有零点六八，波动太小"]],
'3-57':["fork","举例，R的两行是(1,2)、(0,1)","目标RᵀR的左上角是一。哪种乘法次序匹配？","2","用A乘标准正态向量，协方差就成了AAᵀ。想得到RᵀR，要取A＝Rᵀ，不能把顺序调换。",["直接用R","RRᵀ的首项5","取首行自乘，一加四得五"],["用R的转置","RᵀR的首项1","取首列自乘，一加零得一"],["用二倍转置","4RᵀR的首项4","倍数也会平方，首项被放大四倍"]],
'3-58':["bars","示例，目标方差九，比较缩放后方差","哪个正的缩放倍数匹配目标？","2","缩放倍数在算方差时要平方。想让方差变成9，就把原来的数乘3，再用U调整方向。",["乘一","1","原来方差为一，没有放大"],["乘三","9","三的平方为九，是所需的标准差"],["乘九","81","直接乘方差，把波动放得太大"]],
'3-59':["line","这h秒里，船平均每秒走几米？","哪些平均速度和每秒7米相差不到1米/秒？","123","平均速度是7＋h。时间越短，h越接近0，平均速度就越接近每秒7米。",["h＝0.25","7.25","只高出四分之一，差距很小"],["h＝0.5","7.5","高出半个单位，仍在范围内"],["h＝0.75","7.75","高出四分之三，仍不足一"],["h＝1","8","恰好相差一，不是严格小于"]],
'3-60':["bars","商法则中分子的两项与总和","哪两项相加后还要除以分母的平方？","12","先算出分子的导数是32。按商的求导公式，(32×2−8×1)÷2²＝14。",["前项","64","分子导数三十二乘分母二"],["后项","−8","减去原分子八乘分母导数一"],["合并","56","两项已经相加，不能再算一次"]],
'3-61':["line","二阶导数6x在五点的取值","哪个已知驻点向下弯，能判为局部极大点？","2","先看切线是否水平。再看二阶导数，负一处是−6，向下弯是峰。一处是6，向上弯是谷。",["x＝−2","−12","虽然向下弯，但斜率不为零"],["x＝−1","−6","切线水平且二阶导数负，形成局部峰"],["x＝0","0","这里斜率不为零，也没有二阶判据"],["x＝1","6","正的二阶导数对应局部低谷"],["x＝2","12","此处不是驻点，曲线向上弯"]],
'3-62':["path","先对x求导，再对y求导","到哪一步才算完两次偏导，可以代入(2,1)？","3","第一次把y当常数，第二次把x当常数。最后代入，2×2＋3×1²＝7。",["原式","x²y＋xy³","现在就代数值，变量会消失"],["第一次","2xy＋y³","还要对y求导，先别把y换成1"],["第二次","2x＋3y²","两次求导都做完了，可以代入"]],
'3-63':["rack","二次近似的误差最多有多大","哪三张卡相乘，能算出题目要的误差上界？","134","算到二次项，误差就看下一项。三阶导数最多是 1.35，所以误差不超过 1.35×0.3³÷6＝0.006075。",["三阶导上限","1.35","区间里每一点的三阶导数都不超过它"],["平方","0.09","这是二次项用的幂，这次要用立方"],["立方","0.027","0.3连乘三次得到这个数"],["阶乘的倒数","1/6","还得除以3×2×1，等于乘六分之一"]],
'3-64':["rack","展开(1＋kx)(1＋x)","哪两项合起来正好是(k＋1)x？","23","合并两项后多出的kx²总是非负。去掉它只会让右边变小或不变。",["常数项","1","这是1乘1，不含x"],["第一项含x","x","用左边的1乘右边的x"],["第二项含x","kx","用左边的kx乘右边的1"],["平方项","kx²","两个x相乘，不能并进一次项"]],
'3-65':["line","从零开始，牛顿法每轮得到的x","哪些轮次又回到了起点？不算初始值。","35","从0跳到1，又从1跳回0。两个点都不是根，继续按计算器也只会来回跳。",["初始","0","这是出发位置，尚未走过一步"],["第一步","1","用0减去2除以负2，得到1"],["第二步","0","在1处用1减1，回到原点"],["第三步","1","从0再次走回1"],["第四步","0","又做了一次1减1"]],
'3-66':["bars","靠近根时，三种方法的收敛阶","哪些方法在题设条件下，收敛阶大于1？","23","二分法每步减半，是一阶。割线法约1.618阶。牛顿法的下一步误差约与当前误差的平方成正比。",["二分法","1","区间长度每步减半，属于一阶"],["割线法近似","1.618","同时用最近两次误差，阶数在1和2之间"],["牛顿法","2","误差很小时，平方会让它迅速缩小"]],
'3-67':["bars","试A和B，比较算出的初速度","各组都满足A＋B＝1，哪组还能让初速度为零？","3","初速度是−2A−3B。取A＝3、B＝−2时，−6和6正好抵消。",["(1,0)","−2","只留第一项，初速是负2"],["(2,−1)","−1","负4加3，还差1才到零"],["(3,−2)","0","两个速度一正一负，大小相同"],["(4,−3)","1","负8加9，初速已经变成正数"]],
'3-68':["rack","把Q的第一列反号，怎样补救？","对任意可逆方阵的QR分解，还要给R的哪部分反号才能保证乘积不变？","1","Q的第1列配R的第1行。两处都反号，负负得正。规定R的对角元全为正就能固定符号。",["第一行","整行反号","这样所有用到Q第一列的乘积都不变"],["第一列","整列反号","改的是结果的第一列，其他列可能仍受影响"],["只改左上角","一个数反号","若第一行后面还有非零项，就抵消不全"]],
'3-69':["bars","举例，x＝2、y＝5、z＝7","各系数依次加1、加1、减1，哪些变量让预测值增加？","12","两项加起来是7，第三项正好减7。因为z总等于x＋y，每行预测都不变。",["x的贡献","2","系数加1，预测值多2"],["y的贡献","5","系数加1，又多5"],["z的贡献","−7","系数减1，正好扣回前面的7"]],
'3-70':["rack","计算AᵀBA⁻¹的行列式","哪两个数相乘等于1？","13","转置后行列式仍是 −3，求逆后是 −1/3。把三个行列式相乘，得 (−3)×2×(−1/3)＝2。",["A的转置","−3","跟原矩阵的行列式相同"],["B","2","另外两个数的乘积为1，留下这个2"],["A的逆","−1/3","负3的倒数，乘回去就是1"]],
'3-71':["rack","B把(x,y)变成(2x＋y,2y)","哪些非零向量会被B恰好放大两倍？","13","必须有y＝0，所有合格向量都在横轴上。找不到两个独立方向，B不能对角化。",["向右","(1,0)","变成(2,0)，刚好翻倍"],["向上","(0,1)","变成(1,2)，多了横向分量"],["向左","(−2,0)","变成(−4,0)，仍在同一条直线上"],["斜向","(1,1)","变成(3,2)，两个方向放大的倍数不同"]],
'3-72':["rack","找到放大五倍的单位向量","哪些候选既满足y＝x，长度又等于1？","24","(1,1)的长度是√2，两个分量都除以√2才是单位向量。整体反号也可以。",["原向量","(1,1)","方向对了，长度却大于1"],["同向","(1,1)/√2","长度缩到1，两分量仍相同"],["一正一负","(1,−1)/√2","长度到了1，两个分量却不同"],["反向","(−1,−1)/√2","翻转方向不改变放大倍数和长度"]],
'3-73':["bars","检查对角元为0和−1的对角矩阵","哪一项能直接证明它不能当协方差矩阵？","3","两个对角元分别是两个变量的方差。只查左上角和行列式，会漏掉第二个负方差。",["左上角","0","第一个方差为零，允许变量是常数"],["行列式","0","零乘负一还是零，这关能通过"],["右下角","−1","第二个方差小于零，不可能"]],
'3-74':["path","先解Ly，再解Ux","哪两步是在求最终答案x的两个分量？","34","下三角从上往下解，上三角从下往上解。按顺序写回，x＝(1,2)，行列式为3×4＝12。",["L首行","y₁＝5","先求中间量，还没轮到x"],["L次行","y₂＝18−10","用第一个中间量算出第二个"],["U次行","x₂＝8/4","从最后一行算出x₂是2"],["U首行","x₁＝(5−2)/3","代回2，算出x₁是1"]],
'3-75':["rack","不换行，检查乘积左上角","哪两个数的乘积必须等于A左上角的0？","13","两个三角矩阵都可逆，对角元不能是零。可A的左上角是零，所以得先换行。",["L左上","L₁₁","这一项乘U的左上角"],["L左下","L₂₁","它在第二行，算第一行时用不到"],["U左上","U₁₁","它和L的左上角相乘"],["U右上","U₁₂","要算第一列，不能用第二列"]],
'3-76':["rack","四行两列的矩阵，秩为二","精简分解里哪些矩阵是两行两列？","23","U有4行2列，D和V都是2行2列。三块相乘后，还是原来的4行2列。",["U","4×2","左边要接住原矩阵的4行"],["D","2×2","两个奇异值放在对角线上"],["V","2×2","两个右奇异向量，每个长2"]],
'3-77':["rack","两个独立正态分量的密度","哪两个数相乘，能得到均值处的联合密度？","12","方差4和9先开方，得到标准差2和3。两个密度相乘得1/(12π)，这不是单点概率。",["第一分量","1/(2√(2π))","标准差为2，取第一条曲线的峰高"],["第二分量","1/(3√(2π))","标准差为3，取第二条曲线的峰高"],["单点概率","0","连续变量恰好落在一点的概率为零"]],
});

;
Object.assign(window.CatLensRows??={}, {
'4-1':['share','船晚点了吗？','哪些情况会晚点？','123','只遇雾、只检修和两种都有的船都晚点，22%＋12%＋8%＝42%。',['只遇雾','22%','30%里有8%还要检修，剩22%。'],['两种都有','8%','遇雾又检修，也只算一次晚点。'],['只检修','12%','20%里有8%还遇雾，剩12%。'],['准点','58%','没遇雾，也不用检修。']],
'4-2':['fork','两只猫各挂了七面旗','哪些局面下阿橘还有机会赢？','12','领先的都能赢，平局有一半能赢。两边原本机会一样，所以阿橘赢的机会是1/2。',['领先','至少多1面','最后挂蓝旗也能赢。'],['平局','一样多','添一面红旗就能胜出'],['落后','至少少1面','再多一面红旗也至多打平']],
'4-3':['share','先后各抽一张，共210种抽法','哪些情况交换两张牌就能反败为胜？','13','平局有15×2＝30种。其他180种里两只猫各赢90种。',['阿橘牌大','90','互换就变成小白获胜'],['同号','30','手牌交换仍旧是平局'],['小白牌大','90','交换后就变成阿橘赢。']],
'4-4':['fork','1号和12号座位都还空着','有人坐到哪里，就能断定最后一只猫能否坐对？','13','1号和12号被先选中的机会一样。1号先有人坐，12号就能留给最后一只猫。',['一号','第一只的座位','后面每只猫都可以按号坐。'],['中间空位','2到11号','轮到这只猫时又要重新选座。'],['十二号','最后一只的座位','最后一只猫没法坐回自己的位置。']],
'4-5':['loop','例图按顺时针标出浮标角度','从哪枚起顺时针铺180°能兜住全部？','4','从丁顺时针走半圈，跨过0°到140°。甲、乙、丙都在这段弧上。',['甲','10°','到190°还够不着丁'],['乙','70°','甲和丁都留在网外'],['丙','120°','网边在300°，差20°才到丁'],['丁','320°','10°、70°、120°都在网里。']],
'4-6':['rack','四枚徽章按花纹归堆','哪几组能配成两对，而且两对花纹不同？','14','两对不分先后。先从四种花纹里选两种，再从每种的三枚里挑两枚。',['星月','星星月月','各有两枚，配成两对'],['星鱼','星星星鱼','凑完一对星，还剩一星一鱼。'],['鱼花月','鱼鱼花月','花和月不能拼成同纹一对'],['花月','月花月花','打乱位置不影响成对']],
'4-7':['path','先凑三枚，再凑另一种花纹的两枚','哪几步各有三种选法？','23','三枚和两枚不能互换。按顺序选，共有4×3×3＝36种拿法。',['先选花纹','四选一','四种花纹都能凑齐三枚。'],['再选花纹','余下选一','第一种拿完了，只剩三种。'],['挑两枚','三枚挑二','留下哪一枚有三种选择']],
'4-8':['bars','手上已有四张星纹牌','第五张还能拿到哪些花纹？','23','月纹和鱼纹各剩四张，所以第五张有4＋4＝8种选法。',['星纹','4','这一纹的四张已经全拿'],['月纹','0','四张月纹都还在牌堆'],['鱼纹','0','四张鱼纹牌都还没拿。']],
'4-9':['bars','跳七级台阶，按大步次数分类','哪些跳法既有大步又有小步？','23','一个大步有五个位置，两个大步时小步有三个位置。再加全小步共九种。',['大步0次','1','全是小步，排法只有一种'],['大步1次','5','一大四小，给大步挑位'],['大步2次','3','两大一小，给小步挑位'],['大步3次','0','光大步就超过第七级了']],
'4-10':['fork','五只猫学一项技能','要让一对猫不会，任意三只里又有人会，该怎么分？','3','这两只不会，另外三只都要会。每对都要单独安排一项，一共十项。',['全会','0只不会','哪对搭档都不会缺这项'],['一只没学','1只不会','两猫中至少有一只会'],['两只没学','2只不会','任意三只里都能找到会的。'],['三只没学','3只不会','没学的三只一起值班就不行。']],
'4-11':['share','最强的船已经在上半区','第二强的船抽到哪些位置能进决赛？','23','七个空位中，只有下半区的四个位置能避开最强的船，机会是4/7。',['上半区','3','决赛前就会被最强的船淘汰。'],['下半区前两位','2','它能赢下半区的其他船。'],['下半区后两位','2','到决赛才会碰上最强的船。']],
'4-12':['bars','四家店都送错，共有几种送法？','哪些数要加回来，才不会把同一种送法扣太多次？','35','四箱鱼有24种送法。排除至少一家送对的，还剩24−24＋12−4＋1＝9种。',['总数','24','起点是四箱货的所有排列'],['一店','−24','指定一家送对，其余三箱有六种排法。'],['两店','12','六对店各有两种送法要加回'],['三店','−4','哪三家送对，有四种选法。'],['四店','1','四箱全送对只有一种。']],
'4-13':['line','还剩几种没买过的票色？','第几次买到新颜色的机会不到一半？','4','前面没重色，每买一张就少一种新颜色。四张全不同的机会是24/125。',['第一次','5','第一张随便哪色都行'],['第二次','4','只须避开第一种颜色'],['第三次','3','五种中还能用三种，超过半数'],['第四次','2','五种颜色只剩两种没见过。']],
'4-14':['fork','两式相加正好是整数N','(1＋√2)¹²落在哪一段？','2','加上(1−√2)¹²才到整数N。这个差不到0.001，所以前三位小数都是9。',['差得太远','N−1到N−0.001','至少差千分之一，退多了'],['略小于N','N−0.001到N','离N还差一点点，不足千分之一。'],['略大于N','N到N＋0.001','原数加上正数才到整数']],
'4-15':['rack','票号写成10k＋1','哪些票号的立方末两位为31？','24','算到末两位只看30k＋1。要以31结尾，k的个位得是1，所以票号以11结尾。',['一号','1','代入零，末两位是01'],['十一号','11','k为1，三十加一刚好'],['三十一号','31','k为3，算到的是91'],['一百一十一号','111','k是11，30×11＋1＝331。']],
'4-16':['share','假定没有金鱼就不会亮灯','灯亮了，左右两箱可能各装什么鱼？','123','亮灯排除了银银。剩下三种情况机会相等，金金占其中一种。',['金金','25%','两条金鱼会触发亮灯'],['金银','25%','左箱一条金鱼就足够'],['银金','25%','右箱金鱼也能让灯亮'],['银银','25%','没有金鱼，仪器不会亮']],
'4-17':['bars','举例，三艘船各拿了几枚徽章？','每船最后一枚都是金章，哪些船还拿过银章？','23','这三艘船里金章占3/7。船数很多时，每船平均两枚，其中一枚是金章。',['甲船','1','第一箱就是金章，不用再开。'],['乙船','2','第一枚是银章，第二枚才是金章。'],['丙船','4','三枚银后才见到金章']],
'4-18':['share','按80份机会算三次抽签','已知三次都抽到金签，哪些情况还有可能？','12','特殊筒只有一个，但每次都是金签。三次全中共17份，它占8份。',['特殊筒','8','抽到这个筒占8份，三次全是金签。'],['普通筒全中','9','普通筒占72份，除以8还剩9份。'],['普通筒没全中','63','至少有一次没抽中金签']],
'4-19':['rack','每次亮红灯的机会是p','不论p是多少，哪两种顺序的机会总相同？','23','一红一蓝互换顺序，乘积不变。两灯同色就另取新的一组。',['红红','p²','偏红时这组概率变大'],['红蓝','p(1−p)','先红后蓝，两种颜色各一次。'],['蓝红','(1−p)p','交换乘法顺序，结果不变。'],['蓝蓝','(1−p)²','偏蓝时这组更常出现']],
'4-20':['rack','已知第一投比第二投近','从近到远排，哪些情况第三投比第一投远？','12','第一投排在第二投前面，只剩三种排法。其中两种的第三投更远。',['队列甲','123','第三投最远，满足条件'],['队列乙','132','第三投居中，仍比首投远'],['队列丙','312','第三投反而最近了']],
'4-21':['line','排在第几位能免单？','哪些位置比前一位更容易免单？','234','到第四位时免单机会最高，达到21.6%。再往后排，前面的人更容易先中奖。',['第一位','0%','第一位不可能抽到重复图案。'],['第二位','10%','只有抽到第一人的图案才免单。'],['第三位','18%','前两人不同，再抽中其中一种。'],['第四位','21.6%','前三人图案不同，再抽中其中一种。'],['第五位','20.16%','第四人有三成机会抢先中奖。']],
'4-22':['rack','三次报价举例','哪些报价一次比一次高？','14','五种价格里挑三个不同的，有十种挑法。每组三个价格只能从低到高排一次。',['甲','1→3→5','两步都涨，允许跳价'],['乙','2→2→4','第一步持平也不合格'],['丙','1→5→3','最后一次比第二次便宜。'],['丁','2→3→4','连续涨一币也算升序']],
'4-23':['share','第一回选了甲箱','珍珠藏在哪些箱子里，换箱就能赢？','234','首选为空时，船长打开另外两个空箱，换箱就能拿到珠子。',['甲藏珠','25%','甲箱本来有珍珠，换了就没了。'],['乙藏珠','25%','开丙丁后只剩乙能换'],['丙藏珠','25%','乙丁被打开，换入丙箱'],['丁藏珠','25%','乙丙都空，换到丁箱获胜']],
'4-24':['fork','一条鱼和它的后代','哪几种情况最后一条鱼也不剩？','13','生出两条小鱼后，要两家的后代都消失才行。每家消失的机会为q，合起来是q²。',['没有后代','概率1/4','下一代就空了'],['一支延续','另一支消失','只要一支传下去就不算灭绝'],['两支消失','两家都没留下','两条小鱼的后代都消失了。'],['两支延续','两家都在','两家的后代都还在。']],
'4-25':['rack','举例，从左往右摸贝壳','摸到红贝时，哪几排还剩蓝贝和白贝？','13','红贝后面必须还有蓝和白。两种失败事件重合时，红贝排在最末。',['甲','蓝白红白蓝白','后面一蓝两白都在'],['乙','蓝蓝红白白白','蓝贝已全部摸走'],['丙','白白蓝红蓝白','最后两枚刚好各一'],['丁','白蓝白白红蓝','只剩一枚蓝贝了']],
'4-26':['share','先等红，再等蓝，按9份机会算','哪些组合轮到阿橘按出蓝灯？','23','阿橘只按第1、3、5……拍。两段加起来要是奇数，所以一段奇数，一段偶数。',['奇奇','4','两个奇数相加轮到小白'],['奇偶','2','奇数拍再等偶数拍仍是阿橘'],['偶奇','2','偶数拍后再等奇数拍换到阿橘'],['偶偶','1','两段都偶，总数也是偶数']],
'4-27':['fork','阿橘先吃，两种寿司盘规则','哪些情况下，下一口吃到芥末的机会是1/7？','13','吃完不补，盘里剩的寿司越来越少。每次都补，盘里始终是七份。',['开局','七份','一份芥末藏在七份里'],['吃一份没补','余六份','安全吃完后风险升为六分之一'],['补回再打乱','仍七份','补的是普通寿司，芥末仍一份']],
'4-28':['bars','已知当前格没有芥末','哪些组里的每一格都有2/7的机会藏着芥末？','23','两份芥末只能放在其余七格里。每格机会一样，所以下一格也占2/7。',['当前','1','已经验过这格是普通寿司'],['下一格','1','知道下一步往哪走，猜不出它的馅。'],['其余','6','其余六格跟下一格的机会相同。']],
'4-29':['loop','顺时针把八格分成三段','从哪一段出发，下一格就会吃到芥末？','2','两格芥末挨在一起。六个普通格里只有一个紧挨在芥末前面，风险是1/6。',['前五格普通','五格','往前一格还在普通区'],['最后一格普通','一格','紧接着就是第一格芥末'],['两格芥末','两格','已知普通，不能从这段起步']],
'4-30':['rack','三条船分到的金灯数举例','哪组分配能让每艘船都亮起金灯？','2','九个位置选三个共84种。每船各挑一个位置有3×3×3＝27种。',['甲组','2、1、0','第三条船没拿到金灯'],['乙组','1、1、1','每船各占一个金灯位置'],['丙组','0、0、3','三盏都挤上最后一船']],
'4-31':['line','图上标的是先装满的概率','有几箱时，先空仓的机会超过一半？','123','先装满和先清空的概率加起来是 1。有 3 箱时，先装满占 3/8，先空就占 5/8。',['一箱','12.5%','离空仓只差一步'],['两箱','25%','先空占四分之三'],['三箱','37.5%','先空占62.5%，超过一半。'],['四箱','50%','两端等距，机会打平'],['五箱','62.5%','先装满的机会更大。']],
'4-32':['path','举例，四只海鸥先后飞向东、东、西、西','哪两次落下前，选中的船上只有一只海鸥？','13','无论先后，两船都各添两只。每种顺序的机会都是1/30，六种合计1/5。',['首飞东','1/2','东船原先只有一只'],['再飞东','2/3','东船已有两只同伴'],['首飞西','1/4','西船一直只有最初的一只'],['再飞西','2/5','上一只也飞到西边了']],
'4-33':['fork','五分钟没听到汽笛的机会是q','十五分钟一直没听到汽笛，机会是多少？','3','三段都安静要算q×q×q＝1/8，所以q＝1/2。五分钟内听到汽笛也有一半机会。',['单段','q','只管前五分钟的安静'],['双段','q²','还少了最后五分钟'],['三段','q³','三段都没响才合格']],
'4-34':['rack','五条鱼的鳞片示例','哪几组恰好有两条银鳞鱼？','13','有十种办法挑出两条银鳞鱼。每种占8/243，合计80/243。',['甲','银银灰灰灰','前两条银鳞，后三条都灰'],['乙','灰银银灰银','数一数，共有三条银鳞'],['丙','银灰灰银灰','银鳞在第一和第四位']],
'4-35':['share','到达时间，横轴是阿橘，纵轴是小白','哪些区域让早到的猫等了十分钟仍没碰面？','13','两个角的三角形面积各是200，错过占400/900。剩下500/900能碰面。',['左上角','200','阿橘先到，等得太久'],['中央斜带','500','时间差不超过十分钟'],['右下角','200','小白先到，十分钟也不够']],
'4-36':['share','将绳子剪成三段，不考虑恰好一半','哪些情况会让三角形合不拢？','123','一段超过半根，另外两段加起来就不够长。只有三段都短于一半才行。',['左段过半','25%','两个切点都在右半边'],['中段过半','25%','两切点隔了半根绳以上'],['右段过半','25%','两个切点都在左半边'],['全都短','25%','每段都小于另外两段之和']],
'4-37':['bars','等船时间示例，单位为分钟','哪根柱子表示从此刻算起的平均等待？','2','过去二十分钟的空档不影响未来。每小时四艘，下一艘平均再等十五分钟。',['已经等了','20','这是已经过去的时间'],['接着等','15','60分钟除以4，平均等15分钟。'],['合并两段','35','这把前面等的20分钟也算上了。']],
'4-38':['path','把标准正态数乘二，再算四次方','哪一步把四次方的均值放大了16倍？','3','把 2Z 连乘四次，四个 2 相乘就是 16。Z⁴ 的平均值是 3，所以结果是 16×3＝48。',['二阶矩','E[Z²]＝1','标准化后方差为一'],['四阶矩','E[Z⁴]＝3','对三次幂求导带出三'],['缩放','X⁴＝16Z⁴','乘二后取四次方就是乘十六']],
'4-39':['bars','总收入的方差是怎么加出来的？','哪些项的和恰好等于零？','13','协方差要算两次，2×(−2)＝−4，正好抵消东港的4。最后只剩9。',['东港','4','正四恰能抵掉交叉项'],['西港','9','正九大于负项的绝对值'],['交叉合计','−4','两个负二合起来是负四']],
'4-40':['line','抓住一个绳头后，还有几个能选？','哪几次打结还有可能接成一根更长的绳？','12','每次只有一头能闭环。三个闭环概率相加，平均得到23/15个环。',['第一次','5','有四个绳头在其他绳子上。'],['第二次','3','还有两头在另一根绳上'],['第三次','1','只剩自己的另一头']],
'4-41':['line','冰铺配比不同，方差变了多少？','哪两个配比的方差比最小值大1？','13','h为1.5时，方差比原来小9。h为1或2时，只比原来小8。',['h为1','−8','负八比最低的负九多一。'],['h为1.5','−9','平方项归零，就在最低点'],['h为2','−8','配两份也只能把方差减去八。']],
'4-42':['share','第一箱开出几枚鱼币？','哪些情况领完鱼币就结束？','123','开一箱平均得2.5枚，只有四枚才会再送一箱。所以E＝2.5＋E/4。',['一枚','25%','收下一枚就停下来'],['两枚','25%','两枚照收，不能再开。'],['三枚','25%','离再开一箱还差一枚'],['四枚','25%','领完四枚还能重新开始']],
'4-43':['share','一张普通卡和三张金卡，谁在最前？','谁排第一，才会翻到这张普通卡？','1','每张普通卡有1/4机会排在三张金卡前面。平均翻9/4张普通卡，再加一张金卡。',['普通卡','25%','它抢在所有金卡前面'],['金甲','25%','翻到金甲就停下了'],['金乙','25%','金乙翻出来就停，看不到普通卡。'],['金丙','25%','先翻出金丙，普通卡就翻不到了。']],
'4-44':['line','第三杯装多少水，桶才不容易溢出？','哪些情况下，不溢出的机会至少有10%？','12','第三杯越满，留给前两杯的三角形越小。对面积取平均得到1/6。',['零升','50%','前两杯合起来不超一升的机会是一半。'],['半升','12.5%','留给前两杯的空间只剩半升。'],['一升','0%','前两杯都空的概率为零']],
'4-45':['bars','每得一款新章平均要抽几次','抽第几款新章时，可能会先抽到重复的？','23','越接近集齐越难抽到新款。三段等待加起来是5.5次。',['第一款','1','手里还空，必是新款'],['第二款','1.5','三款里已经有一款抽到过了。'],['第三款','3','每次只剩三分之一机会']],
'4-46':['share','一款贴纸在三箱里出现几次？共64种','哪些情况能给这款贴纸记一分？','234','有27种结果一次都没抽到。剩下37种里，不管抽到几张，都只算一款。',['零次','27','每箱都有三种别款可抽'],['一次','27','选中一箱，另外两箱任挑别款'],['两次','9','拿到两张也只算一款。'],['三次','1','全中仍然只算这一款']],
'4-47':['share','两店的逾期记录分布','哪种情况能让两项记录相乘等于1？','1','两家都逾期才记两个1，概率是协方差0.04加上0.2×0.2，共8%。',['都逾期','8%','两个一相乘才是一'],['仅鱼铺','12%','冰铺按时，乘积为零'],['仅冰铺','12%','鱼铺那项为零'],['都按时','68%','两家都记零，乘起来也是零。']],
'4-48':['bars','三家报价从低到高的均值，单位为币','算最高价和最低价平均差多少，要用哪两根柱子？','13','最高报价平均十五币，最低报价平均五币，相差十五减五，也就是十币。',['最低','5','从最高价里减去这五币。'],['居中','10','中间报多少，不用算进差价。'],['最高','15','从最高报价扣去最低报价']],
'4-49':['line','最晚的渡口平均第几分钟开门？','哪种情况比第一种平均晚四分钟开门？','3','最早的渡口晚开12分钟，最晚的平均只晚开4分钟。两个时间的方差一样，相关系数是1/3。',['最早6分','42','第6分钟再加54分钟的三分之二。'],['最早12分','44','44减42，只晚了2分钟。'],['最早18分','46','46减42，正好晚了4分钟。']],
'4-50':['bars','举例，四只蟹直走到桥头用几秒？','等哪只蟹走完，桥上才一只都不剩？','2','相遇时把两只蟹的名字互换，就像都在直走。最后一只何时走完，桥就何时空。',['小红','3','它走的时候桥上还有三只。'],['小蓝','7','最后一只离开才算清空'],['小白','4','它出桥时小蓝还在'],['小青','6','差一秒才等到最后一只']],
'4-51':['rack','按泊位号检查闸门','哪些泊位能过两道闸？','34','既是偶数又在5到8号之间，只有6号和8号。八个号码里两个合格，平均记1/4分。',['四号','4','虽是偶数，却没进后四位'],['五号','5','到了后四位但仍为奇数'],['六号','6','两道闸都亮起绿灯'],['八号','8','最后一位也能通过两道闸']],
'4-52':['rack','举例，从甲浮标开始撒网','四个浮标里，还得看哪几个有没有落在网里？','234','甲就在网边，只看另外三个浮标。每个进网的机会是x，三个都进就是x³。',['甲','已固定','作为网边的甲自动在网内'],['乙','随机','乙落入弧内的机会为x'],['丙','随机','丙不受乙的落点影响'],['丁','随机','丁也有x的机会落进网里。']],
'4-53':['bars','手里已有一对星和一对月，还剩哪些牌？','第五张能拿哪些花纹？','34','再拿星或月都会凑成三张。鱼和花各剩三张，第五张有六种选法。',['星','1','再添则出现三张星纹'],['月','1','再拿月纹就成了三张月。'],['鱼','3','鱼纹是全新的第三种'],['花','3','三张花纹都能作单张']],
'4-54':['line','从起点到各格的跳法数','哪两格的走法数加起来，等于第五格的走法数？','34','最后一步要么从第三格跨两格，要么从第四格走一格。加起来3＋5＝8种。',['第一格','1','还差四格，不能一步到'],['第二格','2','还差三格，一步跨不到。'],['第三格','3','再跨两格就到第五格'],['第四格','5','再走一格就到了。']],
'4-55':['fork','每项技能都列出不会的三只猫','根据名单，阿橘得学哪几项？','23','只要名单里没有阿橘，它就得会。从另外六只里选三只，有二十种选法。',['修帆','橘白灰','阿橘就在不会名单里'],['掌舵','白灰黑','阿橘没在名单里，得学掌舵。'],['看潮','黑花狸','没被列入，须学会看潮']],
'4-56':['path','以十六艘船为例，两强一路晋级','要到决赛才相遇，哪几轮不能抽到对方？','123','十六强时有十五个对手，只怕抽到一个。三轮都避开对方的机会是14/15×6/7×2/3＝8/15。',['十六强','14/15','十五个对手里要避开一艘'],['八强','6/7','七个对手里，另外六个都能赢。'],['四强','2/3','最后一次要错开对方'],['决赛','必相遇','两强此时正该交手']],
'4-57':['line','买几张票会抽到重复号码？','哪些票数下，撞号的机会超过一半？','34','票越多，撞号的机会越大。五张时只有41.86%，六张时就有56.395%。',['四张','27.325%','四张都不同的机会还超过七成。'],['五张','41.86%','离过半还差八个多百分点'],['六张','56.395%','六张时第一次超过50%。'],['七张','69.4765%','新增票只会增加撞号机会']],
'4-58':['share','举例，验箱员随机打开了左箱','左箱是金鱼，哪些组合还有可能？','12','左箱和右箱的鱼色互不影响。左箱是金鱼，右箱仍有一半机会也是金鱼。',['金金','25%','左箱金鱼，另一箱也是'],['金银','25%','左箱是金鱼，右箱可以是银鱼。'],['银金','25%','金鱼藏在没有打开的一侧'],['银银','25%','左箱不可能看到金鱼']],
'4-59':['share','举例，前五投已由近到远排好','最后一投插在哪里，才比原先最近的那投更远？','23','六个位置中，只有插到最前才更近。其余五个都更远，机会是5/6。',['最前','1','排最前就比原来的第一名更近。'],['中间空隙','4','第一投仍然比最后一投近。'],['队尾','1','这次投得最远。']],
'4-60':['fork','一道回声最终消失的概率是q','下一拍有几道回声时，至少要乘两个q？','34','两道都消失要算q×q，三道都消失要算q×q×q。四种情况各有四分之一机会。',['零道','1','已经安静，无须再等'],['一道','q','只剩一道，消失的概率就是q。'],['两道','q²','两道必须都消失。'],['三道','q³','三道里有一道不消失就不行。']],
'4-61':['rack','最后一枚红贝后面还有什么？','先分别扣掉没蓝和没白的情况，要减哪两个数？','12','如果整队最后是红贝，蓝和白就都没了。这部分减了两次，要加回3/12。',['只看红蓝','3/7','红排最后，说明蓝贝都摸完了。'],['只看红白','3/8','红排最后，说明白贝都摸完了。'],['整队','3/12','两种失败重合，应用来补回']],
'4-62':['fork','八份寿司，谁更容易吃到芥末？','谁吃到芥末的机会超过一半？','2','不补时两只猫各吃四个位置。每次补回后，先吃的风险从1/2升至8/15。',['不补先手','4/8','八个位置中有四个归先手。'],['补回先手','8/15','第一口就可能输，8/15比一半大。'],['补回后手','7/15','后吃的风险是1−8/15＝7/15。']],
'4-63':['rack','芥末摆法不同，下一步怎么走？','哪种情况下走一步比重转更安全？','3','随机摆放时重转更稳，紧挨时六个普通格只有一个通向芥末。',['重转','2/8','四分之一是比较基准'],['随机摆，走一步','2/7','两份芥末都在剩下七格里。'],['相邻摆，走一步','1/6','六个普通格只有一个紧挨芥末前面。']],
'4-64':['share','多一箱冰，先满仓的机会多几份？共63份','起初有两箱，要把哪几块合起来？','12','每多一箱，增加的机会就翻倍。前两箱合计占(1＋2)/63＝1/21。',['零到一','1','第一箱占整条的1/63。'],['一到二','2','第二箱比第一箱多一倍。'],['二到三','4','多算这块就变成三箱'],['后三步','56','这是八、十六、三十二的合计']],
'4-65':['rack','共有八十只，东船会有几只海鸥？','哪些数量跟两船平分一样有可能？','234','每船一开始就有一只，东船最后只能有1到79只。每个数出现的机会都是1/79。',['空船','0','原有一只不能飞走'],['只有原来那只','1','新来的全去西船'],['平分','40','东西各添三十九只'],['全落东船','79','新来的全去东船'],['八十只全在东','80','西船起初也有一只']],
'4-66':['bars','随便挑个时刻到码头，时间按分钟算','哪两段时间平均都是十二分钟？','12','离上一艘、等下一艘各十二分钟。长空档更容易被碰上，所以两段加起来平均有二十四分钟。',['离上一艘','12','往回看，平均每小时也是五艘。'],['等下一艘','12','60÷5＝12分钟。'],['所在空档','24','它包含左右两段时间']],
'4-67':['bars','标准正态各次幂的均值','哪些读数会因左右对称而抵消？','13','正负数大小相等时，一次方、三次方相加都为零。平方和四次方却都是正的。',['Z','0','正负误差逐对抵消'],['Z²','1','平方把负号消掉了'],['Z³','0','三次幂仍保留正负'],['Z⁴','3','不管正负，四次方都不会小于零。']],
'4-68':['line','冰铺配比h与组合方差','哪些配比能把方差降到36以下？','234','配半份时方差最小，为32。多配或少配四分之一份，方差都会升到33。',['零份','36','没有抵消任何波动'],['四分之一份','33','比半份少四分之一份。'],['半份','32','平方项恰好清零'],['四分之三份','33','比半份多四分之一份。'],['一份','36','配一整份，方差又回到36。']],
'4-69':['path','往一升鱼缸倒水，装得下的机会有多大？','哪些情况不溢出的机会小于十分之一？','34','倒到第几桶，就把上一次不溢出的概率除以几。四桶是1/24，五桶是1/120。',['两桶','1/2','两桶有一半机会装得下。'],['三桶','1/6','六分之一还大于十分之一。'],['四桶','1/24','六分之一再除以四'],['五桶','1/120','二十四分之一再除以五']],
'4-70':['bars','举例，六条鱼游进四个篓子','哪几个是空篓？','24','每条鱼避开指定鱼篓的机会是3/4。六条都避开就是(3/4)⁶，再乘四得到平均空篓数。',['竹篓','2','进了两条就不算空'],['藤篓','0','六条鱼全都避开它'],['草篓','4','四条鱼也只占用一篓'],['木篓','0','一条都没有，贡献一分']],
'4-71':['line','两家店至少一家断货的机会','哪两个点一个最高，一个最低？','13','两家完全错开，合计20%＋50%＝70%。冰铺断货时鱼铺也断货，合计只剩50%。',['重叠0%','70%','两家从不一起断货，直接相加。'],['重叠10%','60%','这是一种中间安排'],['重叠20%','50%','冰铺断货的日子都算在鱼铺里了。']],
'4-72':['line','共同断货率与相关系数','哪些点让两家记录呈负相关？','12','一起断货的机会减去10%，再除以0.2，就是相关系数。最小是−0.5，最大是0.5。',['同时0%','−0.5','完全错开，相关最小'],['同时5%','−0.25','比独立时少五个百分点'],['同时10%','0','恰好等于两概率之积'],['同时15%','0.25','比独立时多五个百分点。'],['同时20%','0.5','冰铺断货时鱼铺必断货']],
'4-73':['line','最后到港的平均时刻（分钟）','有多少艘时，平均至少要等四十五分钟才能到齐？','234','n艘船全到，平均要等60×n/(n＋1)分钟。船越多，等最后一艘的时间越长。',['两艘','40','40分钟，还差5分钟。'],['三艘','45','60×3/4＝45分钟。'],['四艘','48','48分钟比45分钟多3分钟。'],['五艘','50','50分钟比45分钟多5分钟。']],
'4-74':['line','第一盏灯平均多久亮？单位为分钟','有几盏灯时，平均等上一刻钟或更短？','234','所有灯都没亮的概率为(1−x)ⁿ。按时间积分得平均60/(n＋1)分钟。',['两盏','20','20分钟，比一刻钟多5分钟。'],['三盏','15','刚好只等一刻钟'],['四盏','12','十二分钟已短于一刻钟'],['五盏','10','60÷6＝10分钟。']],
'4-75':['share','两池水位的所有情况按100份算','已知水位都不超过0.8米，剩下哪些情况？','23','只留下两池都不超过0.8米的64份。两池都至少有0.2米的占其中36份，即9/16。',['至少一池超高','36','先排除超过上限的情况'],['有水池偏低','28','都不超上限，但有水池低于0.2米。'],['两池都合格','36','两池都在0.2到0.8米之间。']],
'4-76':['rack','举例，两瓶离左端0.8米和0.2米','交换两个数的位置，哪些结果不会变？','12','先后顺序不影响乘积。可以用排序前两个独立位置，算出乘积的平均值是1/4。',['两数和','0.8＋0.2','交换加数还是一'],['两数积','0.8×0.2','两种顺序都得0.16'],['相减','0.8−0.2','交换后零点六变为负数']],
'4-77':['bars','各泊位离平均值4.5有多远？','哪对泊位对方差的贡献最大？','3','三个距离各出现两次。把0.5、1.5、2.5分别平方，再取平均就是35/12。',['四和五','0.5','偏差平方只有四分之一'],['三和六','1.5','平方后落在中间'],['二和七','2.5','离均值最远，平方也最大']],
'4-78':['path','每小时六单，观察二十分钟','哪些量的数值都是2？','23','先换成三分之一小时，均值和方差都等于参数2。恰有两单的概率是2e⁻²。',['一小时均值','6','一整小时的平均订单数'],['20分钟均值','6×1/3','二十分钟只占一小时的三分之一'],['20分钟方差','λ','泊松分布的方差等于均值。'],['两单概率','2e⁻²','概率小于一，不能等于二']],
'4-79':['path','第三竿才首次钓到鱼','哪些竿要乘上没钓到的概率3/4？','12','先连续两次没钓到，第三次才钓到。机会是3/4×3/4×1/4＝9/64。',['第一竿','空','若上钩就会提前停'],['第二竿','空','这一竿也得空手而归。'],['第三竿','中','此时应当乘四分之一']],
'4-80':['rack','五次调灯记录，亮表示新增一盏','哪些记录恰好第五次点亮第三盏？','13','前四次里挑两次亮，共六种挑法。第五次必须亮，所以机会是6/32＝3/16。',['甲','亮空亮空亮','前四次两亮，末次再亮'],['乙','亮亮亮空空','第三次已经集齐三盏'],['丙','空空亮亮亮','最后三次连续点亮也合格'],['丁','空亮空空亮','总共只有两次成功']],
'4-81':['share','从2米到8米，数字表示每段长度','哪些路段从头到尾都离5米处不超过一米？','23','4米到6米都在要求范围内，占总长的2/6。整段长6米，每米的密度是1/6。',['2到4米','2','从二到四，大部分偏差超一'],['4到5米','1','从四到五，偏差不超一'],['5到6米','1','从五到六，同样在范围内'],['6到8米','2','从六到八，大部分超出范围']],
'4-82':['path','声呐读数换单位','哪一步保证横轴拉长后曲线下面积不变？','3','读数18比均值高两个标准差。换回原密度时，标准正态密度还要除三。',['减均值','18−12','先量出相对均值的偏移'],['位置换算','6÷3','得到横轴上的标准分数'],['高度换算','φ(2)÷3','宽度变三倍，高度缩为三分之一']],
'4-83':['path','累积等候的均值与方差（小时、小时²）','等到第几艘船，等待时间才服从Gamma(4,2)？','4','等 4 艘船，就是把 4 段独立的等待时间相加。均值是 4×0.5＝2 小时，方差是 4×0.25＝1 小时²。',['第一艘','0.5、0.25','只等了一个间隔。'],['第二艘','1、0.5','两段相加，方差翻倍'],['第三艘','1.5、0.75','还差一次到港'],['第四艘','2、1','Gamma(4,2) 中，4 表示等 4 艘，2 表示每小时平均来 2 艘。']],
'4-84':['bars','把各数写成二十五分之几，只画分子','算方差要用哪两根柱子相减？','23','先平方再平均是5/25，先平均再平方是4/25。相减就是方差1/25。',['均值','10','还要先平方才能扣除'],['二阶矩','5','这是平方后的平均值'],['均值平方','4','这是平均后再平方']],
'4-85':['share','八面旗按颜色分','已经抽到了红旗，这一抽排除了哪些颜色？','23','一面旗只有一种颜色。蓝旗机会从2/8降到零，红蓝互斥却不独立。',['红旗','3','这就是已经观察到的颜色'],['蓝旗','2','同一面不可能又是蓝旗'],['黄旗','3','黄旗也与红旗互斥']],
'4-86':['path','去程和回程各有几种选择？','哪几步有四种选法？','23','只有回程渡船需要避开去程。依次相乘，3×4×4×2共96种。',['去程船','3','这里选的是渡船'],['去程栈道','4','每条船线都能接四条道'],['回程栈道','4','原路走回来也允许'],['回程船','2','避开去程已坐的船线']],
'4-87':['bars','依次安排红光、蓝光和白光','安排哪些灯光时还有得选？','12','先挑三个位置闪红，再挑两个位置闪蓝。白光只能放在剩下的位置，共20×3＝60种。',['红光','20','六个位子挑三个'],['蓝光','3','余下三个位置任选两个'],['白光','1','最后一个位置已经锁定']],
'4-88':['rack','举例，五次闪灯依次是蓝白蓝蓝白','哪些位置提供了x³里的三个x？','134','五次闪灯里挑三次蓝，有10种选法。每次蓝又有两种颜色，合计10×8＝80种。',['第一闪','2x','蓝光送来第一个x'],['第二闪','1','白光乘一，不会多出一个x。'],['第三闪','2x','第二个蓝位再添一次'],['第四闪','2x','到这里凑足三次幂'],['第五闪','1','乘一后仍然是三次方。']],
'4-89':['path','举例，满仓四箱，现有两箱','要算先满仓的机会，分子是哪几项相加？','12','把前两项的和除以四项的和。r越接近一，四份就越接近相等，结果也越接近一半。',['第一格','1','从零箱到一箱算第一份。'],['第二格','r','达到当前库存还要加它'],['第三格','r²','尚未到三箱，只进分母'],['第四格','r³','算满仓的四份时才用到它。']],
'4-90':['bars','柱子表示概率，不是密度','哪件事的概率恰好是四成？','2','恰好两箱要算0.7−0.3＝0.4。鱼长在两厘米处的密度虽是0.4，单点概率却为零。',['少于两箱','0.3','不包含两箱的那部分'],['恰好两箱','0.4','累计概率从三成跳到七成'],['恰长两厘米','0','单点没有宽度，面积为零。']],
'4-91':['path','按重量的平方结账','哪个数同时也是平均每箱的鱼币收入？','1','先把每箱重量平方，再算平均，就是每箱收入的平均数。标准差还得从方差开平方。',['二阶矩','1/2','先算每箱的价钱，再按概率取平均。'],['重量方差','1/18','已减去平均重量的平方'],['重量标准差','√2/6','它的单位是千克。']],
'4-92':['bars','展开两笔账的协方差','哪两项因为摊位独立而归零？','23','两摊独立，跨摊的协方差都是 0。只算同一摊的两项，得 2×4−9＝−1。',['2X与X','8','同一摊位的两倍方差'],['2X与负Y','0','跨摊位的交叉项'],['Y与X','0','交换次序仍然独立'],['Y与负Y','−9','同一来源但符号相反']],
'4-93':['bars','总方差里的三个数是怎么来的？','哪些项来自当天平均箱数跟七箱的差？','23','晴天和雾天的平均箱数不同，算出0.75＋2.25＝3。再加晴天本身的波动3，总共是6。',['晴天内部','3','晴天方差四乘四分之三'],['晴天均值','0.75','八比七高一，再平方加权'],['雾天均值','2.25','四比七低三，平方后乘四分之一']],
'4-94':['fork','两池水位都不超过z','哪些情况下，两池都达到y的概率是零？','23','y低于z时，两个水位都能落在y到z之间。y等于z时只剩一个点，再高就不可能了。',['y小于z','边长z−y','两个水位还有活动空间'],['y等于z','单点','两池都恰等于z才行'],['y大于z','空集','下限超过已知上限']],
'4-95':['rack','例取u＝0.3、v＝0.7','哪些瓶子位置满足U≤u且V≤v？','13','两瓶都要进长度v的区间，且至少一瓶不超过u。面积为v²−(v−u)²。',['甲','0.1、0.6','左瓶够靠左，右瓶也没越界'],['乙','0.4、0.5','两瓶都在u的右侧'],['丙','0.2、0.1','交换后左右瓶仍都合格'],['丁','0.2、0.8','右瓶超过了v']],
'4-96':['rack','三只小蟹照镜子','哪只翻转后变成最左边的小蟹？','3','原来最右边的翻过来就在最左边。随机落点的规律没变，所以两端位置的方差相等。',['甲','0.1→0.9','原来最左，翻后最右'],['乙','0.4→0.6','仍然夹在两只之间'],['丙','0.7→0.3','一减最大值就是新最小值']],
'5-1':['share','明天和后天的天气，按16份算','哪几种情况后天有雾？','24','明天晴、后天有雾占3份。明后两天都有雾占2份，合起来是5/16。',['晴晴','9','连续两天都不见雾'],['晴雾','3','先晴再转雾，占十六分之三'],['雾晴','2','雾只出现在明天'],['雾雾','2','明天有雾，后天有一半机会还有雾。']],
'5-2':['fork','渡船从各港出发的下一站','从哪些港口出发，有可能再也回不来？','12','甲能直接去丙，乙能从甲转去丙。到了丙就不再离开，所以只有甲和乙可能一去不返。',['甲港','乙或丙','直奔丙港就回不来'],['乙港','必到甲','从甲再去丙，也能不回乙'],['丙港','仍在丙','每一步都留在原港']],
'5-3':['path','从第一格出发，到零或三就停','怎么走能在两步内到第三格？','2','连上两步就赢，机会是9/16。先上后下会回到第一格，又能从头试一次。',['先下','概率1/4','碰到零格就失败'],['连续上移','概率9/16','两步直达第三格'],['先上后下','概率3/16','回到第一格重新尝试']],
'5-4':['share','上一箱是银鱼，接下来会怎样？','哪两种结果会让比赛立即结束？','12','下一箱是金鱼，阿橘赢。是银鱼，小白赢。只有铜鱼会让比赛回到开局。',['金鱼','25%','金鱼一出，阿橘直接赢'],['银鱼','50%','连续两箱银鱼，小白赢了。'],['铜鱼','25%','不是连续两箱银鱼，重新开始。']],
'5-5':['rack','等到红蓝红就停','哪些记录还能用最后一个红，从它接着等蓝？','13','连续两个红，最后那个还能当开头。红蓝后面再来一个蓝，就得重新找开头。',['甲','红红','后一个红成为新起点'],['乙','红蓝蓝','要先看到红，蓝灯不能当开头。'],['丙','蓝红','最后一个红可以接着等蓝。'],['丁','红蓝红','已经集齐目标并停表']],
'5-6':['fork','已有红蓝，目标红蓝蓝','再闪红灯后，已经凑齐了目标的哪一部分？','2','红蓝后又见红，最后一个红正好能当作新开头。只需再等两个蓝，不用从头来。',['从头','无匹配','末尾还有红，别清空'],['只差两灯','红','最后一个红刚好可以当开头。'],['只差一灯','红蓝','这两灯已变成蓝红']],
'5-7':['rack','阿橘等蓝蓝蓝，小白等红蓝蓝','哪个开头能让阿橘先凑齐？','1','只要先出现过红，接下来两次蓝就让小白赢了。阿橘只有前三次都蓝才有机会。',['甲','蓝蓝蓝','前三灯直接取胜'],['乙','红蓝蓝蓝','第三灯小白已经胜出'],['丙','蓝红蓝蓝蓝','第四灯先出现红蓝蓝']],
'5-8':['share','你等蓝红红，船长等红红蓝','哪些开头会让你在第一次出现连续两红时获胜？','234','开头只要没出现双红，第一对连续红前必有蓝。三种开头合占四分之三。',['红红','25%','下一次蓝光会让船长赢'],['红蓝','25%','以后第一次连红，前面一定有蓝。'],['蓝红','25%','若再闪红就直接取胜'],['蓝蓝','25%','第一对红的前一盏也只能是蓝。']],
'5-9':['share','两红一蓝，先抽者改成后抽者的颜色','按先后顺序，抽到哪两种颜色能马上统一？','3','六种抽法里，只有先抽到蓝色的两种能让三个全变红。每轮成功机会是1/3。',['红红','2','相同颜色不会变化'],['红蓝','2','红变蓝后仍然有两色'],['蓝红','2','唯一的蓝标也被涂红']],
'5-10':['bars','例取第4秒潮位为2，比较记录S²−n','要预测下一秒的记录，该把哪两个数取平均？','23','上涨时记录4，下降时记录负4。两者平均为零，正好等于当前记录。',['此刻','0','现在是2²−4＝0。'],['下一秒涨','4','上升后记3²−5＝4。'],['下一秒落','−4','下降后记1²−5＝−4。']],
'5-11':['line','从各格走到任一桥头的平均步数','站在哪几格，走到桥头平均要21步？','24','从第3格出发，离两头各差3格和7格。第7格正好反过来，所以平均都是3×7＝21步。',['第1格','9','到左边桥头只差一步。'],['第3格','21','三乘七得到二十一'],['第5格','25','从正中间出发平均要走25步。'],['第7格','21','离右端三格，与左边对称'],['第9格','9','与第一格互为镜像']],
'5-12':['share','一网能捕到一到五条鱼，机会相同','捕到几条时，阿橘还得再撒一网？','345','平均每网三条。有五分之三的机会要接着撒，所以平均总数E＝3＋3E/5。',['一条','20%','这一网算进总数后收工'],['两条','20%','刚好到达停止条件'],['三条','20%','三条归你，接着再撒'],['四条','20%','下一网仍有五种结果'],['五条','20%','收获最多也不会停手']],
'5-13':['rack','1和2表示顾客付了几币','哪些排队顺序能一直找得开零钱？','13','每次有人付两币，手头就得有一张一币钞。七十种排法里，十四种能一直找开。',['甲','12121212','每次找零前都刚收一币'],['乙','12211122','第三人来时零钱已经用完'],['丙','11221212','前四人后归零，后面也够'],['丁','21111222','第一人就需要找零']],
'5-14':['line','等连续绿灯，平均要看几次闪灯？','要求连续几盏绿灯时，平均要等十次以上？','34','每多要求一次连续绿灯，平均次数就翻倍再加二。连续四次绿灯平均得等三十次。',['一连绿','2','只等一次成功即可'],['二连绿','6','2×2＋2＝6次。'],['三连绿','14','2×6＋2＝14次，超过十次。'],['四连绿','30','最后一灯失败仍要从头等']],
'5-15':['rack','等红蓝红蓝出现就停','哪些记录只能用最后一个红做新开头？','13','最后两盏都是红时，只留最后一个红。结尾是红蓝蓝时，连一个红也留不下。',['甲','红红','后一盏能当新起点'],['乙','红蓝蓝','最后一盏是蓝，最后两盏也是蓝。'],['丙','红蓝红红','最后一个红还能当新开头。'],['丁','红蓝红','末尾三个字全用得上，只差一个蓝。']],
'5-16':['bars','四段路费，单位为币','哪两段能连成最省钱的完整路线？','24','西港首段贵两币，后段却便宜四币。全程五币，比东港少两币。',['村到东','1','首段便宜，后段要六币'],['村到西','3','到西港后，再花两币就能到灯塔。'],['东到塔','6','经东港合计七币'],['西到塔','2','接上三币的西港路线']],
'5-17':['rack','第一轮报价，等下一轮平均可得三币','报多少钱时，等下一轮平均能卖得更多？','12','等下轮平均有三币。第一轮报一币或两币就等，三币时卖和等都行，四币就卖。',['一币','1','等下轮平均能多两币'],['二币','2','等下轮平均能多一币。'],['三币','3','现在卖和继续等的平均收入一样。'],['四币','4','比继续等待更划算']],
'5-18':['bars','不同比分下，手里应该有几币？','哪两根柱子决定首局投多少？','13','首战过后要么有四币，要么有十二币。八币向两边各差四币。',['首局失利','4','再输就出局，赢了就变成一比一。'],['一比一','8','首局后还不会到这一步'],['首局获胜','12','再赢要有16币，再输要有8币。']],
'5-19':['line','再玩一轮，三种结果的得失加起来','攒到几币时，现在走不会比多玩一轮差？','34','赢一币和赢两币共多三币，遇到海鸥会丢掉已有的钱。攒到三币就打平，再多就不值了。',['一币','2','再玩平均多得三分之二币'],['两币','1','再玩一轮平均能多得三分之一币。'],['三币','0','两种选择在此打平'],['四币','−1','再冒险反而拉低期望']],
'5-20':['fork','已有两币，攒够三币即走','哪些结果让阿橘带着钱结束？','12','超过三币也能全部拿走。这一轮可能拿3、4或0币，平均(3＋4＋0)÷3＝7/3币。',['再得一币','3','刚好到门槛就收工'],['再得两币','4','多出的那一币也归阿橘'],['海鸥来袭','0','本轮清空，一币不剩']],
'5-21':['rack','再翻一张，然后按最好的办法玩','剩哪些牌时，继续翻平均能比现在停多赚？','23','看接下来平均能多赚多少。只要大于零就值得翻，刚好为零时两种选择一样好。',['一红两黑','0','再翻和现在停，平均收入相同。'],['一红一黑','1/2','先黑可追平，先红可停'],['两红一黑','4/3','余下红卡多，值得继续'],['两黑','−1','硬翻一张就要亏一币']],
'5-22':['path','已知第二小时潮位为1.5','预测第五小时潮位时，哪些变化还不能确定？','234','前两小时的结果已经知道。后面三小时的变化互相独立，每小时方差为一，合计为三。',['起始读数','B(2)＝1.5','这次已经读到1.5，不用再猜。'],['第三小时','B(3)−B(2)','从第二小时往后，第一段就要猜。'],['第四小时','B(4)−B(3)','新的一段独立波动'],['第五小时','B(5)−B(4)','这一小时的变化也不知道。']],
'5-23':['line','把潮位读数平方后会显示几？','哪两个不同读数让平方仪都显示4？','15','正二和负二的平方都是四。知道潮位，第二个读数就完全确定，所以二者不独立。',['潮位负二','4','负数平方也能得到四'],['潮位负一','1','只与正一成对'],['潮位零','0','两个仪表在此同为零'],['潮位正一','1','平方后仍显示一'],['潮位正二','4','和负二得到同一高度']],
'5-24':['rack','举例，前后各三分钟的潮位变化','哪些情况第三分钟高于零，第六分钟低于零？','14','先涨再跌只占1/4。跌幅还得比涨幅大，这又占一半，所以总共是1/8。',['甲','1、−2','起先为一，合计负一'],['乙','2、−1','虽有回落但还在零上'],['丙','−1、−2','前段已经跌到零下'],['丁','2、−3','后段跌幅超过前段涨幅']],
'5-25':['bars','报警边界与起点的潮位平方','在哪些潮位会第一次报警？','13','无论碰到正三还是负三，潮位平方都是九。平均报警时间就等于这两个结果的平均值。',['负三','9','碰到下边界立即报警'],['零点','0','在起点还没有报警'],['正三','9','碰到上边界同样报警']],
'5-26':['fork','截至时刻四，忽略终点恰等于二','哪两类轨迹能从第一次碰到二起，上下翻转配成对？','12','碰到二后，把往下走的那段翻到上面，机会不变。因此曾经碰到二的机会是终点高于二的两倍。',['终点高于二','已穿过','从零到二以上，一定经过二。'],['触线后回落','终点低于二','反射后终点就超过二'],['始终在线下','从未碰到','从没碰到二，没地方开始翻转。']],
'5-27':['rack','等到t还没到，概率下降得有多快？','从1一直往右算，哪些曲线下的面积会越加越大，没有上限？','12','等到t还没碰到正二的概率，下降得像1/√t一样慢。所以几乎肯定能等到，平均时间却是无穷大。',['平方根倒数','1/√t','累积面积随根号时间增长'],['一次倒数','1/t','对数增长也没有上限'],['二次倒数','1/t²','总面积有限，恰好为一']],
'5-28':['bars','停止观测时可能的潮位','算最后停下来的平均潮位，要用哪两个数？','13','停时只有正四和负二两种结果。平均潮位是零，所以4p−2(1−p)＝0，得p＝1/3。',['红灯','−2','亮红灯的概率是1−p。'],['起点','0','是目标均值而非终点'],['绿灯','4','亮绿灯的概率是p。']],
'5-29':['rack','救援艇仪表显示exp(−X)','小艇到达边界时，可能看到哪些读数？','13','指数仪表的期望保持一。用成功时的1/e与失败时的e加权得p＝e/(1＋e)。',['失败','e','位置负一，取负后为正一'],['出发','1','出发时尚未到达边界'],['成功','1/e','位置正一，取负后为负一']],
'5-30':['fork','给小艇加临时上界a','把上界推得越来越远，哪个读数会接近零？','3','下界的读数还是e³，上界的读数接近零。平均值保持一，所以碰到负三的机会趋向1/e³。',['下界负三','e³','下边界始终没有移动'],['初始零点','1','初值独立于上界位置'],['上界正a','exp(−a)','a越大，负指数越小']],
'5-31':['rack','举例，已知第一小时潮位为3','哪个数是此时对Z(2)的预测？','2','预测第二小时的潮位，平均还是3。仪表还要乘2，所以预测值是6，不等于现在的3。',['当前读数','3','这只是时刻一的显示'],['按已知潮位预测','6','潮位预测三再乘时刻二'],['没看潮位时','0','没利用已知潮位的信息']],
'5-32':['path','给B³用伊藤公式','哪一步直接给出dt的系数？','3','三次方求两次导数得到6B。伊藤公式里还要除以二，所以dt前面是3B。',['一阶导','3B²','它与随机增量相乘'],['二阶导','6B','还缺一个二分之一'],['二阶导减半','3B','这才直接乘在dt之前']],
'5-33':['share','上轮点数和是五，本轮共16种掷法','哪些点数和能直接定输赢？','12','掷出八，阿橘赢。再掷出五，小白赢。其余十一种结果都会打断连续两次五。',['和为八','1','一对四点让阿橘立即赢'],['和为五','4','连续两轮都是五，小白赢。'],['其他和','11','下一轮得重新开始数。']],
'5-34':['bars','两种灯光顺序各要等几秒？','等到红蓝蓝，平均要把哪两段时间加起来？','12','等到第一盏红平均用两秒，之后再等六秒，共八秒。中途再见红，就用它做新开头。',['等首红','2','先找红蓝蓝的第一灯'],['已有红再等','6','中途出现的红灯还能当新起点。'],['从头等三蓝','14','这是另一组实验的完整等待']],
'5-35':['rack','船长等红蓝红，你等红红蓝','哪些开头能保证下次亮蓝灯时你就赢？','13','末尾有两个红，后面多几个红也不怕。只要一出蓝，你就赢了。',['甲','红红','接个蓝就凑齐红红蓝'],['乙','红蓝','再来蓝只会变成红蓝蓝'],['丙','蓝红红','末尾两个红正好能用']],
'5-36':['rack','先手选好后，后手最高胜率是多少？','哪些先手选法能把后手的最高胜率压到最低？','34','红蓝对调不影响胜率。先手再会选，后手也能赢到三分之二。',['红红红','7/8','后手选蓝红红，几乎都能赢'],['红红蓝','3/4','只有开场双红才对先手有利'],['红蓝红','2/3','后手选红红蓝最好'],['红蓝蓝','2/3','后手也选红红蓝，胜率一样']],
'5-37':['bars','四个浮标，追查颜色来自哪一枚','四个来源合成一个，哪一步最费时？','3','只剩两个来源时，六种配对里只有一种有用。三段平均共等九轮。',['四变三','1','随便抽两枚都能合并'],['三变二','2','六种配对里有三种能合并'],['二变一','6','最后两个来源得正好配成一对']],
'5-38':['fork','原有两枚红，第一枚改成第二枚的颜色','哪种抽法会让红浮标多出一枚？','2','先抽非红再抽红，本来有4/15的机会。知道最后全红后，这个机会升到2/5。',['先红后非红','剩一红','红色被其他颜色盖掉'],['先非红后红','变三红','第一枚跟着第二枚变红'],['两枚都是红','仍有两红','本来就红，不用改色']],
'5-39':['rack','灯塔值班猫要当场停笔','哪条规则完全不用偷看后面的灯？','1','连着看见两次红就能马上停。提前一秒停或认出最后一次，都得先看未来。',['等到双红','第二个红就停','当前和上一盏都看到了'],['蓝灯前停','提前一秒','得知道下一盏是不是蓝'],['最后一次红','前十秒内','还得确认后面再也没有红']],
'5-40':['bars','举例，灯塔在正三格，礁石在负两格','哪两根柱子表示小船能停下来的位置？','13','平均位置仍是零。走到正三的机会是2/5，平均走3×2＝6分钟就停。',['礁石','−2','往后走到负二就停'],['起点','0','回到起点也得继续走'],['灯塔','3','往前走到正三就到灯塔']],
'5-41':['rack','举例，两船送冰、两船取冰','哪些顺序能让每条取冰船都有冰拿？','14','六种排法只有两种够用。任何时候，取冰船数都不能超过送冰船数。',['甲','送送取取','存两箱后依次取走'],['乙','取送取送','第一条船就拿不到冰'],['丙','送取取送','第三条船来时冷柜已空'],['丁','送取送取','每次取冰前都先存一箱']],
'5-42':['rack','从第二格出发，八步后回到原地','哪些路线中途碰到过零？','13','从起点到首次碰零的路上下翻转，就能从负二走到正二。共28条符合。',['甲','下下上上下下上上','第二步就到了零'],['乙','下上下上下上下上','一直在第一格和第二格之间'],['丙','上下下下上上下上','第四步刚好到零']],
'5-43':['line','平均等待分钟数加上2','哪一个点的高度减去2，得到等三连绿的平均分钟数？','3','每多等一盏绿灯，平均时间就翻倍再加二。把每一项都加二后，就能直接翻倍。',['一连绿','4','去掉二，平均等两分钟'],['二连绿','8','去掉二，平均等六分钟'],['三连绿','16','十六减二是十四分钟'],['四连绿','32','这要再多等一盏绿灯']],
'5-44':['rack','红红蓝蓝蓝红红，比较开头和结尾','哪些长度的结尾跟同样长的开头一模一样？','124','对得上的是一盏、两盏和全部七盏。对应分数2＋4＋128＝134。',['一盏','红','开头结尾都是红'],['两盏','红红','两边都连着两个红'],['三盏','蓝红红','开头是红红蓝，顺序不同'],['七盏','完整灯语','整段和自己当然相同']],
'5-45':['rack','已知时间、油价和固定手续费','算现在能买卖多少油，还要查哪两项？','12','卖油看存量，买油看舱里有多少空位、钱够不够付油款和手续费。',['剩多少油','库存','决定能卖多少，还能装多少'],['剩多少钱','余额','付完油款还得够付手续费'],['上次油价','旧报价','下一次油价与上一次无关'],['已交易几次','次数','过去的开销已经算进余额']],
'5-46':['rack','首轮拒绝后平均还能卖8.5币','下面哪些报价值得第一轮就卖？','34','第二轮报八币以上就卖，第一轮要十币以上才卖。因为第一轮拒绝后，平均还能卖到8.5币。',['六币','6','比等下轮少两币半'],['八币','8','还比等待的均值低半币'],['十币','10','现在卖平均多一币半'],['十二币','12','已经是可能的最高价']],
'5-47':['bars','比分三比三，账户余额（币）','哪两笔余额用来倒算这局该备多少钱？','13','赢后六十四，输后为零。两数的平均是本金，差的一半是投入，都是三十二币。',['赢后','64','赢下这局就夺冠'],['开局','32','这是倒推出来的结果'],['输后','0','输掉决胜局就得归零']],
'5-48':['line','再转一次比现在走平均多赚几枚？','哪些余额下再转一次不再占便宜？','34','一到五共能多拿十五枚，转到六会丢掉全部余额。攒到十五枚就打平。',['三枚','2','十五减三，再除六'],['九枚','1','六种结果平均还多一枚'],['十五枚','0','多赚的和会丢的抵消'],['二十一枚','−1','再转平均反而少一枚']],
'5-49':['fork','例图还剩两黑一红','如果决定继续，接下来可能到哪些局面？','23','抽黑机会是2/3，抽红是1/3。后续收益已经算了这张签的钱，别再算一次。',['现在停','拿一币','停了就不再抽签'],['抽到黑','剩一黑一红','只拿走了一张黑签'],['抽到红','剩两黑零红','红签已经全部抽完']],
'5-50':['rack','已知从零出发，轨迹连续','还要同时满足哪两条，才能确定是标准布朗运动？','12','只看某一刻的分布不够。还要检查各段变化的分布，以及不同时间段是否互相影响。',['各段变化','长度h时为N(0,h)','任意一段都要符合这个分布'],['不重叠的段','变化彼此独立','前一段的变化不能决定下一段'],['共用随机数','√t乘同一个Z','每段都取决于同一个随机数']],
'5-51':['rack','过了h个时间单位，怎样抵消平均增长？','哪两张卡能分别修正平方和指数读数？','13','平方平均多出h，指数平均乘上exp(9h/2)。所以a＝1，b＝9/2。',['平方减去','h','新变化的方差就是h'],['指数里减去','3h','取三的平方后还要除二'],['指数里扣除','9h/2','这能让平均倍数回到一']],
'5-52':['path','首次碰到正三，怎样从概率算出密度？','哪一步给导数带来第二个负号？','3','对累计概率求导，两处负号抵消。最后得到3φ(3/√t)除以t√t。',['反射','乘以2','碰线的两类路径一样多'],['对外层求导','−φ','从一减去分布函数带来负号'],['对内层求导','−3/(2t√t)','时间越长，三除以根号时间越小']],
'5-53':['bars','到达边界时的潮位平方','哪两根柱子要按到达机会取平均？','13','四分之一机会停在正六，四分之三停在负二。平均时间是9＋3＝12。',['上界','36','六的平方乘四分之一得九'],['出发','0','还没到边界，不能算终点'],['下界','4','四乘四分之三得三']],
'5-54':['path','小艇先到上界a的概率','哪两步给出了方程需要的边界值？','13','在下界成功率为零，在上界为一。中间要让μp′＋p″/2等于零。',['下界负b','p(−b)＝0','已经失败，不可能先到上界'],['区间内','μp′＋p″/2＝0','这是描述区间内部的方程'],['上界a','p(a)＝1','已经到达成功位置']],
'5-55':['bars','举例，已知第一秒潮位为二','哪些时刻的预测读数大于现在，说明它不是鞅？','23','潮位的预测值一直是二，仪表却要乘上时间的平方根。预测读数跟着变。',['第1秒','2','现在就是二，不比自己大'],['第4秒','4','潮位二乘根号四得四'],['第9秒','6','潮位二乘根号九得六']],
'5-56':['rack','看B³−3tB的变化','哪两项恰好相互抵消？','12','B³多出3Bdt，减去三倍tB正好扣掉这一项。剩下的变化只含dB。',['来自三次方','3Bdt','二阶导数减半得到正三倍B'],['来自修正项','−3Bdt','对时间求导得到负三倍B'],['随机变化','3(B²−t)dB','它乘的是dB，需要保留']],
'5-57':['path','从第一天开始看巡逻艇','哪两步只说明换港，没算第一天在哪儿？','23','还要乘第一天就在东港的机会。三步依次相乘，结果是1/10。',['第一天在东','2/3','这一步确定起点'],['东到西','1/4','要先在东港才用这个数'],['西到东','3/5','第二天在西港才这样算']],
'5-58':['fork','四个港口，下一站去哪儿？','从哪些港口出发，下一站离开，两步后一定回来？','23','乙和丙来回走，离开就能回来。甲回不去，丁从来没离开。',['甲','去乙或丁','没有任何船从别处回甲'],['乙','去丙','丙的下一站一定是乙'],['丙','去乙','乙的下一站一定是丙'],['丁','留在丁','它根本没有离开过']],
'5-59':['fork','从甲平均还等a分钟，从乙平均还等b分钟','哪些走法用了一分钟后还得继续等？','234','只有从甲直接出雾才能马上结束。到了乙，还得先回到甲，平均光回甲就要两分钟。',['甲到雾外','等完了','花这一分钟就能出去'],['甲到乙','平均还等b分钟','进了乙还得先回甲'],['乙到甲','平均还等a分钟','回到原来的出发点'],['乙留在乙','平均还等b分钟','又花一分钟，位置没变']],
'5-60':['bars','例图站在第三格，往东为正','哪一步出现的机会最大？','1','往东有三份，往西只有一份。平均向东半格，因此下一步的预测比现在高。',['向东一步','75%','走到第四格，机会更大'],['向西一步','25%','走到第二格，机会较小'],['原地不动','0%','每次都得走一步']],
'5-61':['fork','到达正一后，仪表不再变化','哪些情况下下一步的平均读数等于现在？','12','到达前上下各半，到达后固定显示一。两种情况下预测值都不变。',['还没到','上下各半','涨跌会互相抵消'],['已经到达','显示一','之后一直显示一，不再变'],['换个规则','每步必涨一格','按这个新规则，平均值也会涨']],
'5-62':['bars','先选路线再看风向，平均费用（币）','哪些费用来自出发前就能确定的选法？','12','选东线平均六币，西线固定五币。想花三币半得先知道风向，题里做不到。',['一直选东','6','顺逆风各半，二和十取平均'],['一直选西','5','哪种风向都只花五币'],['看风再选','3.5','出发时还不知道这次的风向']],
'5-63':['bars','橘队和蓝队目前二比二，各比分所需余额','哪两种余额可能在打完下一局时用到？','13','赢后要四十八，输后要十六。现在备三十二，投十六就能两边都对上。',['三比二','48','赢一局就会到这里'],['三比三','32','还得各赢一局，才会到三比三。'],['二比三','16','输一局就会到这里']],
'5-64':['path','第八分钟的读数分成三段','哪一段同时出现在第二分钟和第八分钟的读数里？','1','两个读数共用前 2 分钟的变化，协方差就是这段时间的方差 2。相关系数是 2÷(√2×√8)＝1/2。',['零到二分','B(2)','两个读数都经历了这一段'],['二到五分','B(5)−B(2)','这一段跟前两分钟独立'],['五到八分','B(8)−B(5)','最后三分钟也只影响后一次']],
'5-65':['rack','仪表显示exp(aX)，比较a＋a²/2','哪个a既能让结果为零，又能区分两个边界？','3','零和负二都能消掉漂移，但选零只会显示一。选负二才能看出先到哪一边。',['a为零','0','不管在哪里都显示一'],['a为负一','−0.5','−1＋0.5＝−0.5，没有抵消。'],['a为负二','0','负二加二得零，读数还随位置变']],
'5-66':['rack','潮尺显示tX²，分开看各项','哪些项要加到dt的系数里？','123','把乘 dt 的项放一起，系数是 X²＋2tX＋4t。最后的 4tX 乘的是 dB，要分开算。',['时间变化','X²','对t求导留下X²'],['平均移动','2tX','把dX里的dt代入'],['二阶变化','4t','波动系数二要先平方'],['随机变化','4tX','它乘的是dB，不能加进去']],
});

;
Object.assign(window.CatLensRows??={}, {
'6-1':['fork','股票不分红，两张都是欧式期权','只调高一项，哪些会让看涨和看跌一涨一跌？','13','股价上涨，看涨券更值钱，看跌券更便宜。提高行权价，结果正好相反。',['标的','现价↑','股票涨了，低价买的权利更值钱，高价卖的权利更便宜。'],['波动','波动率↑','波动越大，两边都更有机会赚得多，损失却有限。'],['约定','行权价↑','买入变贵，卖出却能拿更多钱。']],
'6-2':['bars','今天要花多少钱？K 是行权价','选哪两笔，能在股价低时保留 K，股价高时用 K 换一股？','13','买看涨券花 8 币，再存 49 币，共 57 币。股票只要 52 币，剩下 5 币就是看跌券的价格。',['看涨券','8','涨过 K 时，它给出超出 K 的部分。'],['股票','52','股票要搭配看跌券，图中缺这张券。'],['存款','49','存入 49 币，到期就有 K 币。']],
'6-3':['bars','行权柜台的三张价签（币）','要算等到期至少值多少，应该用哪两个数相减？','13','等到期再付 50，今天存 48 就够。60 减 48 得 12，比今天行权至少多 2 币。',['现价','60','想想现在直接买一股需要多少钱。'],['行权款','50','这是今天行权要立即付清的金额。'],['预存款','48','今天存这么多，到期就有 50 币。']],
'6-4':['line','买两张高执行价看跌，卖三张低执行价看跌','到期净收入曲线上，哪些采样点恰好不收也不付？','145','股价为零时两边抵消，到 60 后都不行权。中间两段各自线性，始终非负。',['股价0','0','两边都对应 120 币，互相抵消。'],['股价20','20','高价券收入 80，低价券支出 60。'],['股价40','40','低价券已归零，高价券还给 40。'],['股价60','0','高价券也到达零支付的折角。'],['股价80','0','两种看跌券都已没有行权收益。']],
'6-5':['path','利率为零，算股价波动带来的收益','哪一步算出了股价波动每年能带来多少收益？','3','波动带来的收益目前是每年 2 币，时间损耗刚好抵消它，所以 Theta 是 −2 币/年。',['波动尺度','0.2×50','这里只把相对波动换成价格波动。'],['平方','10²','得到瞬时方差率，还没乘价格曲率。'],['带入曲率','100×0.04/2','乘上 Gamma 再除以二，得 2 币/年。'],['对冲平衡','取相反数','这里求的是时间项，符号已经翻转。']],
'6-6':['bars','看涨券的两笔现值与本金（币）','用有正负号的柱子直接相加，哪两笔能还原券价？','23','收股折成 44.8 币，支付折成 −35.2 币，合计 9.6 币。两个权重不可互换。',['股票全价','80','只有行权时才收股，不能计入全价。'],['收股部分','44.8','把股票现价乘 N(d₁) 得到收股现值。'],['付款部分','−35.2','行权款现值乘 N(d₂)，支出要扣掉。']],
'6-7':['fork','放大观察两笔报价间的路径','哪些描述与经典 BS 的连续价格路径相容？','13','连续路径可以很陡，仍会经过中间的价位。真正的跳跃会直接越过一段价格。',['陡坡','一分钟涨20%','哪怕用时很短，也可以连续爬升。'],['断崖','瞬时跳涨20%','同一时刻左右价格不同，路径断开。'],['绕路','先急跌再回升','急转方向不妨碍经过每个中间价。']],
'6-8':['bars','下一期的三个金额（币）','下期股价可能是哪两个数？','13','股票平均要值 21，比 15 多 6。上涨能多拿 15，所以需要 6÷15＝40% 的上涨概率。',['下跌','15','跌了就只值 15 币。'],['存款','21','21 币是存款到期的金额。'],['上涨','30','涨了就值 30 币。']],
'6-9':['rack','拆开 V′＝u′(x)·(1/S)','再次求导时，哪些卡片是乘积法则给出的相加项？','13','两个因子都要轮流求导。两项都带 1/S²，乘回 S² 后正好剩下 u″−u′。',['左因子变','u″/S²','链式法则再给一个 1/S。'],['旧一阶式','u′/S','这是求导前的乘积，还没往下算。'],['右因子变','−u′/S²','对倒数求导产生负号和平方分母。']],
'6-10':['fork','拿着三分之一股等首次触及','一直持有到碰线，最后可能遇到哪两种情况？','23','触及时卖出可得 5 币。一直没碰到时头寸几乎必然趋于零，建仓只需 2 币。',['买入','股价6','此时是买入成本，还没有走到结局。'],['碰线卖出','股价15','碰线立刻卖掉三分之一股，恰得 5。'],['从未碰线','股价趋零','没触及时，所持股票极限价值为零。']],
'6-11':['rack','令 v 为一年的累计方差','取倒数再求平均，哪些因子要一同乘到 10 上？','12','常数和正态平均各给半份指数，合成 exp(v)＝1.2，平均支付就是 12 币。',['漂移翻号','exp(v/2)','分母的负漂移取倒数后变正。'],['随机平均','exp(v/2)','标准正态指数求平均再贡献一半。'],['原价漂移','exp(−v/2)','这是股价里的因子，取倒数后不能照搬。']],
'6-12':['bars','把 Delta 统一换成股数','要先算调仓之前的净敞口，应选哪几根柱？','12','40 张券相当于 26 股，再加手上 5 股，卖出 31 股才能让一阶变化为零。',['看涨合计','26','每张 0.65 股，乘 40 得 26 股。'],['原有现股','5','原来的股票也会随股价一起涨跌。'],['拟卖股数','−31','这是为消除敞口准备的后续交易。']],
'6-13':['fork','看涨券每次都取 S＝K','临近到期时，图中哪些量趋于零？','12','平值让对数价差消失，剩余项随 √T 趋零。Delta 是 N(d₁)，极限就在正态中点。',['价差项','ln(S/K)','两价相等，比值为一，对数恒为零。'],['时间尺度','√T','剩余期限缩短，开方后也趋于零。'],['斜率','N(d₁)','d₁ 靠近零，累计概率却靠近一半。']],
'6-14':['bars','跌价后的 Delta 账本（股）','哪两根柱表示买回股票前账户里已有的敞口？','13','合计为 38−55＝−17。买回 17 股，股票头寸就从 −55 回到 −38。',['看涨券','38','100 张新 Delta 各为 0.38。'],['待买回','17','这是为填平负缺口而新增的交易。'],['原卖空','−55','股价虽变，未调仓时空头股数不变。']],
'6-15':['bars','年波动率 20% 的期限换算','哪些期限的波动率正好是三个月的整数倍？只点更长的期限。','24','期限放大四倍，波动率才放大两倍。三个月取 10%，平值券近似值为 4 币。',['三个月','10%','这是比较基准，期限没有拉长。'],['一年','20%','一年含四个季度，波动率翻一倍。'],['一年半','24.49%','六个季度的倍数是 √6，图中取近似。'],['两年三月','30%','九个季度开方，恰好是三倍。']],
'6-16':['bars','快到期时，Gamma 分母里各项是原来的几倍？','把期限缩至 T/4 后，哪些因子保持原大小？','13','只有时间的平方根缩成一半。密度近似不动，Gamma 就差不多翻倍。',['股价','1','题设股价不动，比例仍是一。'],['期限平方根','0.5','√(T/4) 只有原来的一半。'],['波动率','1','波动率固定，不随日历变化。']],
'6-17':['fork','正利率下，明天再看这张券','哪张期权很可能收到行权款，因收款日临近而增值？','2','股价远低于 K 时，看跌券很可能按 K 卖出。越快拿到这笔钱，它今天就越值钱。',['实值看涨','股价远高于K','行权时要付钱，付款临近反而不利。'],['实值看跌','股价远低于K','几乎必定能按 K 卖出，收款更近了。'],['虚值看跌','股价远高于K','几乎收不到行权款，难靠贴现受益。']],
'6-18':['line','Delta 为零，二阶损益（币）','哪些点能配成一对，验证涨跌 3 币的损益相同？','15','二阶项是 0.4 乘价格变动的平方。方向翻转，损益仍为正 3.6 币。',['跌3','3.6','负三平方为九，乘 0.4 得 3.6。'],['跌1.5','0.9','跌幅减半，二阶收益只剩四分之一。'],['原价','0','没有价格变动，这里是曲线最低点。'],['涨1.5','0.9','与跌 1.5 配对，距离还差一半。'],['涨3','3.6','正三平方同样为九，右端等高。']],
'6-19':['path','波动率报价换单位','在哪一站能直接读出与 Vega＝16 相乘的变化量？','3','从 22% 到 25% 增加 3 个百分点。按小数代入，一阶增值约 0.48 币。',['起始','0.22','这是原来的水平，不能当增量。'],['后来','0.25','这是新水平，还要减掉起点。'],['相减','0.03','变动已按 1.00 的报价单位表示。']],
'6-20':['bars','三档行权价反推的波动率','点出比中间档至少高 9 个百分点的两翼。','13','低档的波动率比中档高 10 个百分点。高档的波动率比中档高 9 个百分点。曲线呈微笑形，单凭这一点还不能判定有套利机会。',['低档','31%','低档的波动率比中档高 31%−21%＝10 个百分点。'],['中档','21%','这是谷底，正用来衡量两侧高度。'],['高档','30%','高档的波动率比中档高 30%−21%＝9 个百分点。']],
'6-21':['line','举例取 S＝100，T＝1，平值近似报价','图中三个报价里，阿橘要把哪两个取平均？','13','两端平均约 7.956，中间约 7.966。波动率每次都多 10 个百分点，第二次涨价却更少。',['波动10%','3.988','阿橘先在低端算出了这一张。'],['波动20%','7.966','阿白才直接按波动率中点估价。'],['波动30%','11.924','阿橘把这个高端报价也放进平均。']],
'6-22':['path','对行权价连续求两次导数','哪两站的表达式还保留了贴现因子 D？','12','二阶导数是折现后的概率密度。把 0.018 除以 0.9，就得到原来的密度 0.020。',['一阶','−D·尾概率','提高门槛少付的钱也要折到今天。'],['二阶','D·密度','尾概率求导变号，D 仍在原位。'],['还原','二阶导数/D','这一步刚好把贴现影响除掉。']],
'6-23':['line','看涨价差的到期净支付（币）','哪些价位已经摸到净支付的天花板？','45','超过 42 后，继续上涨的收入被空头抵消。天花板是 12 币，折现为 11.4 币。',['终价24','0','较低门槛还没跨过。'],['终价30','0','刚碰下端折角，净收入仍为零。'],['终价36','6','只走完了两档行权价之间的一半。'],['终价42','12','刚到上端折角，差价已全拿到。'],['终价48','12','多收到的 6 币正好要付出去。']],
'6-24':['line','双买同价券，扣费后净损益（币）','哪些终价离 50 恰好 11 币，能复现原题的净利润？','15','向任一侧走 11 币都能收到 11 币。再扣两券总价 7 币，净赚 4 币。',['终价39','4','看跌券有收入，正是原题的情形。'],['终价44.5','−1.5','看跌收入不足以抵过成本。'],['终价50','−7','两张都收不到，损失全部券费。'],['终价55.5','−1.5','只涨了 5.5 币，还没回本。'],['终价61','4','看涨券接棒，涨 11 也赚 4。']],
'6-25':['bars','到期奖金（币）','哪些样本鱼价会把同一笔奖金记入期望？','34','超过 70 都只发 8 币。乘总中奖概率 35% 得 2.8 币，再折现得 2.66 币。',['鱼价69','0','还在门槛下方，不发奖金。'],['鱼价70','0','恰好碰线也不满足严格大于。'],['鱼价71','8','刚刚超过就能领足固定奖金。'],['鱼价100','8','远超门槛也不会多领一份。']],
'6-26':['line','对称价差的到期支付（币）','图中哪些采样点与严格大于 50 才付 1 币的合约不同？','234','价差用斜坡跨过门槛，数字券却一步跳过。鱼价正好是 50 时，价差组合付半币，数字券付零。',['鱼价49','0','斜坡起点和数字券都为零。'],['鱼价49.5','0.25','斜坡开始上升，数字券仍付零。'],['鱼价50','0.5','半张低价券已付半币，数字券未触发。'],['鱼价50.5','0.75','数字券已付足，斜坡还差四分之一。'],['鱼价51','1','斜坡到顶，两份支付重新一致。']],
'6-27':['bars','举例取 B＝20，柱高为 A 的币价','在哪些情况下，交换赚的钱至少够买半股 B？','34','要赚半股 B，就要多出 10 币。先算正价差，再除以每股 B 的价格。',['A＝15','15','比 B 还便宜，放弃交换即可。'],['A＝25','25','价差 5 币，只换得四分之一股。'],['A＝30','30','正好多 10 币，够换半股。'],['A＝40','40','多出整整 20 币，够换一股。']],
'6-28':['bars','价格比的年方差拆项','若相关系数从 0.5 变成 1，哪些柱子的高度不变？','12','两根方差柱各为 0.09。相关升至一，协方差项变成 −0.18，价格比波动归零。',['A方差','0.09','只由 A 自己的波动率平方决定。'],['B方差','0.09','对数相减，B 的方差仍取正号。'],['交叉项','−0.09','这一项含相关系数，绝对值会翻倍。']],
'6-29':['bars','组合方差乘一万，横标为第一渔场占比','哪些配比的方差严格低于全投第一渔场？','34','两处不相关，组合能分散风险。方差最低点在第一处占 80%，此时柱高为 80。',['占零','400','全投第二处，方差是基准四倍。'],['占一半','125','平均分配仍让高风险的一边占得太多。'],['占七成','85','49 加 36 得 85，低于基准。'],['占八成','80','64 加 16 得 80，达到最小。'],['全投','100','这是用来对比的基准本身。']],
'6-30':['share','一天的损失分布','预留 5 币时，图中哪些情形能全额覆盖？','12','两块相加为 97%，已跨过 95%。少留一点就只覆盖 90%，所以 5 币是最低线。',['损失0','90%','当天平安，无需动用预留的钱。'],['损失5','7%','正好把预留款用完，没有缺口。'],['损失50','3%','还缺 45 币，落在未覆盖的尾部。']],
'6-31':['share','两艘独立出航的船','两船共留 10 币时，哪些情形能应付？','123','两船同时平安仅 92.16%，加上单船受损就达 99.84%。合并后的 VaR 多了 10 币。',['都平安','92.16%','两个平安概率相乘，尚不足 95%。'],['仅甲受损','3.84%','甲损失 10，乙无需赔付。'],['仅乙受损','3.84%','船名互换，仍只需 10 币。'],['一起受损','0.16%','两笔共要 20 币，超出预留额。']],
'6-32':['bars','收益率涨一个百分点的价格账（币）','只计算债券价格的变动额，应该合计哪些项？','23','先按久期减 4 币，再按凸性加回 0.1 币。价格约为 100−4＋0.1＝96.1 币。',['旧价','100','这是本金基准，最后才加回。'],['久期项','−4','收益率上升 0.01，价格先减去 100×4×0.01＝4 币。'],['凸性项','0.1','凸性是 20，补回 100×20×0.01²÷2＝0.1 币。']],
'6-33':['bars','一张反浮债的金额久期拆分','要加出整张反浮债的金额久期，哪些柱子来自多头？','123','三根 350 加一根 −100，得到 950。再除以现价 100，修正久期为 9.5。',['固定甲','350','买入第一张，金额久期取正。'],['固定乙','350','第二张同向持有，再加 350。'],['固定丙','350','第三张补齐固定端合计 1050。'],['两张浮息','−100','卖空两张，每张要扣掉 50。']],
'6-34':['path','确定利率下化简远期报价','哪两次改写直接用到了贴现因子 D 是常量？','12','利率已知，D 就是固定的数。分子和分母里相同的 D 约掉，远期和期货就同价了。',['分子','E[DS]→D E[S]','确定的 D 能搬到期望外面。'],['分母','E[D]→D','常数的平均仍是它自己。'],['约分','D/D→1','相同非零因子相除只是代数运算。']],
'6-35':['bars','举例，两种情形各半，价格单位为币','若低价时 D＝1，高价时 D＝0.8，哪个报价低于等权均价？','3','高价只获 0.8 的相对权重，远期约为 48.89，低于按两种终价等权算出的期货 50。',['低价情形','40','这是一个终价样本，没有取平均。'],['期货报价','50','两种情形等权，正好落在中间。'],['远期报价','48.89','用 40 加上 48，再除以权重和 1.8。'],['高价情形','60','这一端贴现因子更小，权重较轻。']],
'6-36':['bars','CIR 噪声系数除以 σ','当长期均值为 5% 时，哪几个利率位置的漂移向上？','12','柱高看利率的平方根，漂移方向看利率与长期均值之差。两条规则分开读。',['利率1%','0.1','低于均值，噪声小，漂移向上。'],['利率4%','0.2','离均值只差一点，仍有向上拉力。'],['利率9%','0.3','噪声最大，漂移反而指向下方。']],
'6-37':['line','示例 θ＝3，a＝2，漂移随 r 变化','图中哪几个 r 对应向下的漂移？','34','每向右一步，漂移就少 2。负斜率来自 −ar，θ(t) 决定整条线的高度。',['r＝0','3','此刻没有反馈项，只剩正的 θ。'],['r＝1','1','减掉 2 仍有正的 1。'],['r＝2','−1','反馈超过了常数项，开始向下拉。'],['r＝3','−3','偏得更高，向下拉力也更强。']],
'6-38':['bars','举例 S＝50，立即行权收益（币）','把 K 从 40 提到 60 后，哪些柱子会从正值降至零？','1','看涨的行权收入随 K 不升，看跌的随 K 不降。任一可行权时刻都能这样比较。',['看涨K40','10','原先低价买入可赚 10，提高到 60 就放弃。'],['看跌K40','0','起点为零，提高 K 后反而能收钱。'],['看涨K60','0','这是提高以后的终点，已经为零。'],['看跌K60','10','这是提高以后的看跌收益，反而为正。']],
'6-39':['path','短券周三到期，长券周五到期','哪几天长美式券可以照搬短美式券的行权决定？从周一开始。','123','短美式券能行权的整段时间都在长券里。欧式券只有到期日可选，不能这样照搬。',['周一','本周起点','两张美式券都已可以行权。'],['周二','短券到期前','短券提前行权时，长券也可以跟。'],['周三','短券到期','最后一个共同的行权日也在内。'],['周四','只剩长券','属于长券多出来的选择。'],['周五','长券到期','短券已过期，无决定可供照搬。']],
'6-40':['bars','复制组合的初始净支出（币）','哪些柱子代表今天拿回的钱，要冲减买股票的成本？','23','把收到的两笔从 48 中扣掉，净付 4 币。分红权已卖掉，到期只剩股价减行权款。',['买股','48','买入股票需要付钱，是正支出。'],['卖分红权','−3','期权拿不到分红，先卖掉这笔权益。'],['借入','−41','今天收到借款，到期归还行权款。']],
'6-41':['bars','美式看涨减看跌的候选差额（币）','哪些差额没有越过题中的无套利上下界？','234','上端用 54 减行权款现值 46，下端用 54 减足额预留的 50。两端都允许取等。',['甲','3','小于 54−50，连下界都没达到。'],['乙','4','这是保留足额行权款给出的下界。'],['丙','6','位于两个端点之间，没有越界。'],['丁','8','恰好达到同条件的欧式平价差。'],['戊','9','超过 54−46，美式看跌的价值被低估。']],
'6-42':['bars','举例 K＝50，存款到期值 53，柱高为剩款','哪些终价下买回股票的成本碰到了上限？','234','越过 50 就能行权买回。最贵也只花 50，银行多出的利息 3 币始终能留下。',['终价40','13','按市价买回，省下的十币也归你。'],['终价50','3','市价等于行权价，正到上限。'],['终价60','3','改按约定价买回，留下三币。'],['终价90','3','再贵也能用看涨权把成本锁在五十。']],
'6-43':['fork','正利率下的提前行权时机','哪些情形有支持提前行权的理由？','13','看跌可以提早收到行权款，看涨可能赶在除息前拿分红。两种提前行动的动机不同。',['看跌','股价永久归零','同样收 K，早点拿就能多赚利息。'],['无息股看涨','从不分红','今天付 K 会放弃利息，没有分红可拿。'],['除息前看涨','大额除息前','有机会抢在除息前成为收息股东。'],['除息后看涨','唯一除息后','分红已经错过，此后没有新分红。']],
'6-44':['bars','买三张高价看跌，卖五张低价看跌','图中哪些终价能让零成本组合严格赚钱？','234','从 0 到 30 净收入为终价两倍，随后按三倍价差下降。只有开区间 (0,50) 内为正。',['终价0','0','150 币收入和支出完全抵消。'],['终价10','20','两边行权，净留两倍终价。'],['终价30','60','低价看跌刚好归零，收入最高。'],['终价40','30','高价看跌每张仍能收到 10 币。'],['终价50','0','最后三张也失去行权收益。']],
'6-45':['rack','拆看 dV−Δ dS','对冲后，伊藤展开里哪些项保留在瞬时收益中？','23','股票变化项刚好被抵消。时间项加曲率项，等于组合净值 V−SΔ 的无风险利息。',['股价项','V_S dS','卖空 Δ 股正好抵掉这一项。'],['时间项','Θ dt','时间照常流逝，持股不能把它抵消。'],['曲率项','σ²S²Γ dt/2','布朗增量的平方给出额外的 dt 项。']],
'6-46':['rack','把不同时刻的价格都折回今天','哪些表达式已把金额统一到零时刻？','13','终点和中途都换成零时刻的币值。折现价格是对同一笔支付的条件期望，满足鞅性质。',['今日','V(0,X₀)','在零时刻本身，无需再贴现。'],['途中报价','V(t,Xₜ)','还以 t 时刻的币值报价。'],['途中折现','e^(−rt)V(t,Xₜ)','乘上贴现因子后口径回到零时刻。'],['终点原款','f(X_T)','到期才付的钱还要乘 e^(−rT)。']],
'6-47':['bars','查表后补齐负侧概率','要代入看跌公式，应该取哪两根概率柱？','24','正态分布左右对称。行权款 50 乘 0.62，再减标的 48 乘 0.54，得到 5.08 币。',['N(d₁)','46%','这是看涨收股项使用的权重。'],['N(−d₁)','54%','以一减去 46%，配给交出的股票。'],['N(d₂)','38%','看跌要用它的互补概率。'],['N(−d₂)','62%','从百分百扣掉 38%，配给收到的行权款。']],
'6-48':['fork','精确复制的工具箱','要配出任意细的仓位并给现金部分融资，哪些工具必需？','13','例如 Delta 为 0.37，要能交易零股，也要能借贷现金。实际预期收益率由对冲抵掉。',['零股柜台','可买0.37股','整股进位或舍去都会留下价格风险。'],['收益预测','令 μ＝r','复制不要求实际漂移等于无风险利率。'],['资金账户','按 r 存借','现金有余可存，短缺时也能借入。']],
'6-49':['path','把 z 换成 y＝z−v，v＝σ√T','哪两项表示换元前后，积分从哪儿开始？','13','原来从 −d₂ 开始。把 z 换成 z−v，起点也要减 v，变成 −d₁。所以股票这部分的现值是 S N(d₁)。',['原坐标','−d₂','Z 高过这里就会行权。'],['密度配方','φ(z−v)','这是新密度的形状，还不是边界。'],['新坐标','−d₂−v','下限跟着坐标减 v，正好等于 −d₁。']],
'6-50':['path','把定价方程送进热方程','哪两步分别消去零阶价格项与一阶空间导数？','23','变换后得到热方程。按方差为 σ²τ 的正态分布给初值加权，离得越近，权重越大。',['取对数','y＝ln S','先把系数变为常数，漂移还留着。'],['换金额','乘 exp(rτ)','乘积求导补出 rV，抵掉原来的 −rV。'],['移坐标','加(r−σ²/2)τ','坐标跟着漂移走，一阶导数消失。'],['取平均','高斯卷积','方程已经化好，这一步用来求解。']],
'6-51':['rack','给倒数合约的指数记账','哪两张卡各贡献了一个 −rT？','14','先取倒数把利率变成负项，再折现多扣一次。两半波动项加起来，指数为 (σ²−2r)T。',['利率翻号','−rT','原股价中的利率在分母，倒过来变负。'],['方差翻号','σ²T/2','这是倒数把方差修正翻成正项。'],['随机平均','σ²T/2','正态指数求平均又补一半方差。'],['回到今天','−rT','把未来支付折回今天再扣利率。']],
'6-52':['rack','给期权的四个旋钮贴标签','只拧利率旋钮，其余哪些旋钮要锁住？','134','只让利率 r 移动，测得的偏导叫 Rho。若 Rho 为 12，利率升 0.01 约增值 0.12。',['股价','S','不锁它就会混入 Delta 的变化贡献。'],['利率','r','这是唯一要拨动的旋钮。'],['波动率','σ','固定它才能排除 Vega 的影响。'],['日历时间','t','锁住时钟，避开时间流逝的影响。']],
'6-53':['rack','把看涨价对股价的导数摊开','在共同分母 Sσ√T 上，哪些分子来自对 d₁、d₂ 的链式求导？','23','因为 Sφ(d₁)＝Bφ(d₂)，两项一正一负正好抵消。只剩下对 S 求导得到的 N(d₁)。',['直接项','Sσ√T N(d₁)','这一项来自对最外面的 S 求导。'],['收股修正','S φ(d₁)','对 N(d₁) 求导，保留原来的 S。'],['付款修正','−B φ(d₂)','对 N(d₂) 求导，付款仍取负号。']],
'6-54':['path','平值看涨的一年期查表路线','哪一站的数字要拿去当正态分布表的输入？','3','零对数价差不能抹掉利率和半方差。把 0.05 除以 0.2，取 N(0.25) 得约 0.599。',['价差','ln(1)＝0','这里只清掉了平值时的价差。'],['分子','0.03＋0.02','利率加半方差，还未按波动率缩放。'],['标准化','0.05/0.2','这一步才凑齐无分红看涨的 d₁。'],['查表后','0.599','这是分布函数的输出，已经是 Delta。']],
'6-55':['fork','股价调高后重新搭建零净值组合','哪些目标量会随股价上升而增加？','13','d₁ 和 d₂ 一起增大。卖空数量随 N(d₁) 增长，存款则跟着 N(d₂) 增长。',['卖空股数','N(d₁)','要抵掉更高的看涨 Delta。'],['行权款现值','B','利率、期限与行权价都未变。'],['银行存款','B N(d₂)','固定金额乘更高的累计概率。'],['净值目标','0','这是建仓时规定的目标，仍为零。']],
'6-56':['fork','固定 K＝50，让剩余时间趋零','哪些固定股价下，看涨和看跌两张券的 Gamma 都趋零？','13','两张券的 Gamma 相同。快到期时，股价固定在 45 或 55，Gamma 都趋近 0，固定在 50 则越来越大。',['S＝45','低于行权价','d₁ 冲向负无穷，密度很快消失。'],['S＝50','恰好平值','密度留在峰顶附近，分母却趋零。'],['S＝55','高于行权价','d₁ 冲向正无穷，密度也会消失。']],
'6-57':['fork','股价固定，看临近到期时的 Theta','要让时间项冲向负无穷，哪种情况使 φ(d₁) 稳在正数附近？','2','平值时，φ(d₁) 接近 0.4，分母 √T 却越来越小。这一项前面有负号，所以 Theta 越来越负。',['虚值','固定 S＜K','标准化价差去左尾，密度逼近零。'],['平值','固定 S＝K','价差项消失，d₁ 接近零。'],['实值','固定 S＞K','标准化价差去右尾，密度同样很小。']],
'6-58':['bars','近乎必行权的日历时间贡献（币/年）','哪些柱子要按符号加入 Theta，且在本题近似下非零？','12','分红项每年增加约 8 币，行权款项减少约 2 币，净变化约为正 6 币/年。',['分红项','8','剩余期限缩短，标的折算值回升。'],['行权款项','−2','要付的钱现值上升，对组合不利。'],['密度项','0','按题设忽略极小的正态密度项。']],
'6-59':['line','举例 Γ＝2，σ²S²Δt＝1，近似净损益','哪些价格变动能当作“稳赚”说法的亏损反例？','234','此例损益约为变动平方减一。波幅太小，正曲率补不回时间损耗，因此有亏损情形。',['跌1.5','1.25','平方超过一，收益足够抵扣时间损耗。'],['跌0.75','−0.4375','下跌不够多，平方仍小于一。'],['不动','−1','没有曲率收益，只留下时间损耗。'],['涨0.75','−0.4375','小涨也不够补回流逝的时间。'],['涨1.5','1.25','涨幅够大，出现正的近似收益。']],
'6-60':['rack','先算每单位波动率的 Vega','要得到 15.6，还没换算到一个百分点前，应该相乘哪些卡？','124','80 乘期限的平方根 0.5，再乘密度 0.39 得 15.6。两张券各上涨约 0.156 币。',['股价','80','现金敏感度需要乘当前股价。'],['√T','0.5','四分之一年开方，数值变成一半。'],['波动增量','0.01','这是下一步把 Vega 换成金额才用的。'],['φ(d₁)','0.39','公式用密度，题目已经给出近似。']],
'6-61':['line','举例，同一天的行权价与隐含波动率','按图中报价，哪些行权价反推出的波动率低于 25%？','34','行权价越高，反推波动率越低，形成负偏斜。横轴换的是行权价，不能据此预言未来。',['K＝40','30%','左端报价对应较高的波动率。'],['K＝50','25%','刚好等于分界值，未低于它。'],['K＝60','22%','比中间的参考水平低三个百分点。'],['K＝70','20%','最右一档再降两个百分点。']],
'6-62':['fork','Volga 的符号由 d₁d₂ 决定','哪些情形会让价格对波动率的曲线在该处向上弯？','13','两个 d 同号才向上弯，异号向下弯。只有波动率均值，无法确定先定价再平均的高低。',['远虚值','d₂＜d₁＜0','两个负数相乘得正，局部向上弯。'],['远期平值','d₂＜0＜d₁','一正一负，局部向下弯。'],['远实值','0＜d₂＜d₁','两个正数相乘，Volga 为正。']],
'6-63':['bars','用四分之一股覆盖价差，柱高为剩余金额','哪些终价下股票价值恰好用完，没有余量？','14','从股价的四分之一扣掉价差支付，余量始终非负。买股只花 6 币，比备足现金更省。',['终价0','0','股票和价差同时归零。'],['终价20','5','价差还没启动，股票价值全剩下。'],['终价35','3.75','股票值 8.75，只需支付 5。'],['终价40','0','四分之一股值 10，刚好覆盖最高支付。'],['终价60','5','支付封顶，股票却继续上涨。']],
'6-64':['line','双买跨式，暂不扣权利金（币）','图中哪些正支付全部由看跌券提供？','12','折角左边靠看跌，右边靠看涨。两边合起来给出终价到 50 的绝对距离。',['鱼价30','20','可按 50 卖出，比市价多拿 20。'],['鱼价40','10','低于行权价十币，看跌单独出力。'],['鱼价50','0','正碰折角，两张都没有正支付。'],['鱼价60','10','距离虽是十币，收入来自看涨。'],['鱼价70','20','右侧越走越高，仍由看涨支付。']],
'6-65':['path','数字券从定价到平值对冲','哪些步骤仍须把 S 当变量、K 当常数，不能先消掉 S/K？','12','先求导再代入平值。数字券 Delta 为贴现因子乘 φ(d₂) 再除以 Sσ√T。',['写价格','e^(−rT)N(d₂)','保留对数价差，才知道股价如何影响价格。'],['求导','d₂′＝1/(Sσ√T)','固定 K 求导才能留下 1/S。'],['代平值','S＝K','导数已算完，才可用相等条件化简。']],
'6-66':['bars','每档所需张数，假设 K＞1','哪些半宽 ε 会让每档需要至少两张券？','123','每份价差最多付 2ε，要付一币就取倒数。半宽越小，需要的张数越多。',['ε＝0.05','10','一份仅收 0.1，拼足一币要十份。'],['ε＝0.1','5','两档相距 0.2，需五份。'],['ε＝0.25','2','宽度半币，两份恰好达到要求。'],['ε＝0.5','1','一份的价差已经能付一币。']],
'6-67':['share','把标准正态按 ±0.2 划成四块','哪几块拼起来等于 N(0.2)−N(−0.2)？','23','两小块共占 15.86%，也就是交换权值 0.1586 股 B。乘每股 50 币得到 7.93 币。',['左尾','42.07%','低于 −0.2 的部分已整块扣掉。'],['−0.2到0','7.93%','从左门槛走到中线，取左半小块。'],['0到0.2','7.93%','由对称性，右半小块一样大。'],['右尾','42.07%','超过 0.2，连第一个累计量都没包含。']],
'6-68':['bars','方差与协方差都乘一万','求第一船队权重的分子时，哪两根柱要做减法？','23','第二方差减协方差得 550。分母是两方差之和再减两份协方差，为 700，比值 11/14。',['第一方差','225','第一方差参与分母，这里先不取。'],['第二方差','625','第一队的权重分子用另一队的方差。'],['协方差','75','从第二方差扣掉这部分共同波动。']],
'6-69':['rack','一个基点的三种写法','点出和一个基点完全相等的写法。','13','一个基点是万分之一。市值 2000 乘修正久期 4.5 再乘它，约跌 0.90 币。',['小数','0.0001','这是代入久期公式的直接写法。'],['百分号','1%','这一档有一百个基点，放大百倍。'],['百分点','0.01个百分点','百分之一的百分点正好是一个基点。']],
'6-70':['bars','半年利息账，例取重置年利率 10%','复制反浮息时，哪两笔利息不随重置利率变化？','12','各收 4，按新利率付 5，净收 3。买两张固定债、卖空一张浮息债，收的利息就和反向浮息债一样。',['固定甲','4','年息八币，半年收入四币。'],['固定乙','4','第二张同样按固定票面收息。'],['浮息空头','−5','年利率重置为 10%，半年付五币。']],
'6-71':['rack','抱着一箱鱼干等交割','若单独调高某项费率，哪些会抬高远期报价？','12','融资和仓储都增加持有成本，收益则冲减成本。净费率 r＋u−y 按连续复利累积。',['融资','r','借钱买货的利息推高交割成本。'],['仓储','u','多交一笔库房费，成本也增加。'],['持有收益','y','鱼干带来的收益可以抵掉一部分开销。']],
'6-72':['fork','给期货多头看结算时机','哪些情况会让分期结算比等到最后更有利？','14','高利率时收到钱，低利率时融资。负协方差让远期减期货的价差为负。',['高息收钱','再投资','盈余正好赶上较高的存款收益。'],['高息补钱','借款','这时借钱需要承担更重的利息。'],['低息收钱','再投资','钱虽到手，再投资却赚得少。'],['低息补钱','借款','需要融资时恰好能少付利息。']],
'6-73':['rack','模型柜台的四张名牌','哪些模型先跟踪短利率 r，再推其他期限的价格？','124','三种短利率模型先盯一个点。HJM 直接跟踪每个未来到期日的瞬时远期利率。',['Vasicek','常波动回复','先描述当前短率向长期均值靠拢。'],['CIR','平方根波动','用短率的平方根控制噪声大小。'],['HJM','f(t,T)','把所有 T 排开，直接给整条曲线建模。'],['Ho–Lee','时变漂移','漂移可以调节，状态仍是短利率。']],
'6-74':['path','均值到价格下界的三站','哪一站把看涨的折角作用到平均终价上？','2','凸支付在均值处的值不超过平均支付。乘 0.9 折回，能保证今天至少值 15 币。',['平均终价','60/0.9','先把现价换到到期日口径。'],['过行权门槛','取减50的正部','这一站用上了凸函数和詹森不等式。'],['折回今天','乘0.9','已经有了支付下界，再折算到今天。']],
'6-75':['bars','本币利率 4%，柱高为 r−q','给外币看涨和期货看涨定价，哪些 q 设置各有用处？','23','持有外币能收 2% 外息，填 q＝2%。期货报价要零漂移，填 q＝4% 抵掉本币利率。',['q＝0%','4%','既没有扣掉外息，也没让漂移归零。'],['q＝2%','2%','外币可以生息，正好扣去外币利率。'],['q＝4%','0%','把本币利率完全抵消，适合期货报价。']],
'6-76':['line','股价到 30 前，持有 0.2 股的价值（币）','哪两个点分别表示今天的成本和首次碰线的支付？','25','持股价值随股价同比例移动。30 时值 6，12 时值 2.4，从建仓到触及无需调股数。',['股价6','1.2','6 是目标支付，不是今天的股价。'],['股价12','2.4','起点持有五分之一股，成本 2.4。'],['股价18','3.6','比起点高，却没到触发价。'],['股价24','4.8','仍需再走六币才能碰线。'],['股价30','6','刚好卖出凑齐应付的六币。']],
'6-77':['bars','双重对冲的 Delta 贡献（股）','哪几根柱既改变 Delta，也有非零 Gamma 贡献？','12','先卖 30 张期权抵消 Gamma，也削掉 15 股的 Delta。再卖 15 股，另一项也归零。',['原头寸','30','原有两项敞口为 30 和 6。'],['卖30张券','−15','卖一张，两个数分别减 0.5 和 0.2。'],['卖15股','−15','股票的 Gamma 为零，只修一阶风险。']],
'6-78':['fork','K＝50，卡面依次写阿橘和阿白的到期价值','哪些情形下阿白的组合严格更值钱？','13','阿橘的备兑看涨把上限钉在 50，阿白的保护性看跌把下限钉在 50。只有正中间相等。',['股价35','35 与 50','阿白能按 50 卖出，阿橘跟着股票跌。'],['股价50','50 与 50','两份附加的期权此时都没有正支付。'],['股价65','50 与 65','阿橘交股封顶，阿白仍能享受上涨。']],
'6-79':['line','看跌价差的到期净收入（币）','哪几个点已经达到收入上限，即使再跌也不会多收？','12','跌到 45 以下，两张看跌期权都要结算。多领的部分刚好要赔出去，最多净收 60−45＝15 币。',['终价37.5','15','两边一起结算，净收两档之差。'],['终价45','15','刚到封顶的折角，再跌会被空头抵消。'],['终价52.5','7.5','还在斜坡上，只用到高价看跌。'],['终价60','0','刚碰较高的门槛，还没开始收钱。'],['终价67.5','0','高于两档看跌的行权价。']],
'6-80':['line','蝶式组合的到期支付（币）','哪些采样点有正支付，且卖出的中间档已开始付款？','4','过 50 后每涨一币，两张空头多付两币，低档多收一币，净额下滑，直到 60 归零。',['终价40','0','左端刚到起点，三档都没有正支付。'],['终价45','5','只有低档贡献，中间档还没启动。'],['终价50','10','正到峰顶，中间档支付还是零。'],['终价55','5','低档收 15，中间两张合计付 10。'],['终价60','0','中间档付足 20，净额已经归零。']],
'6-81':['line','三次收盘记录（币）','哪次让敲出券作废，却仍要参加平均价计算？','2','第二天冲过 65，之后回落也救不回敲出券。三天均价是 60，另一张可收 5 币。',['第一天','50','收盘还低于障碍，也低于行权价。'],['第二天','70','这一跳越过 65，均价计算仍保留它。'],['第三天','60','回到障碍下方，先前敲出仍然有效。']],
'6-82':['bars','今天选券，未来才行权（币）','比较今天的看涨价和看跌价，应该相减哪两根柱？','13','同条件欧式平价用今天的两个金额相减。48 减去 46 为正 2，选择看涨券。',['现价','48','股票今天就值这么多。'],['行权面额','50','未来才付的金额，时间口径不一致。'],['行权现值','46','把未来五十币折回来，才能和现价比。']],
'6-83':['bars','将各个平方量放大一万倍','要算收实现方差一方的结算额，应相减哪两根柱？','13','先把两种波动率分别平方。放大后为 625 和 400，做差净收 225 币。',['实现方差','625','25% 平方后再乘一万得到 625。'],['差的平方','25','先做差会带来合同中没有的交叉项。'],['约定方差','400','20% 的平方乘一万，是要扣的固定端。']],
'6-84':['bars','货币账户测度下价格比的年漂移拆项','哪些柱是伊藤公式额外带来的非零修正？','23','分母方差加 4%，交叉项扣 3%，合计漂移为 1%。换到 B 计价的对应测度后才归零。',['两股漂移差','0%','两股原漂移都是 r，相减直接抵消。'],['分母方差','4%','对 B 取倒数，多出 0.2 的平方。'],['交叉项','−3%','相乘要扣 0.5×0.3×0.2。']],
'6-85':['rack','给三支船队的组合列条件','哪些卡必须作为等式约束交给优化器？','13','钱要投完，预期收益取 9%，在这两条约束下让 wᵀΣw 最小。允许空头，不必限制非负。',['资金','Σwᵢ＝1','全部投入，净权重相加为一。'],['方差','wᵀΣw','这是要尽量缩小的目标值。'],['收益','Σwᵢμᵢ＝9%','权重乘各自收益再求和，须达指定水平。'],['方向','wᵢ≥0','允许做空，不应排除负权重。']],
'6-86':['share','100 天按损失由小到大排队','哪几块合在一起，恰好组成最差 5 天？','234','最差五天包括两个零。损失共 100，除以 5 得 ES 为 20 币，而第 95 天损失为零。',['前95天','95%','全都不亏，第 95 天正给出 VaR。'],['第96至97天','2%','虽也不亏，仍要补足五天的名额。'],['第98至99天','2%','这两天各亏 10 币，合计二十。'],['最后一天','1%','最差的单日贡献八十币损失。']],
'6-87':['bars','利率上移一基点的损益（币）','把哪些单笔损益相加，才能得到这组多空仓的总变化？','12','相同市值不能抵消不同久期。多头亏 0.50，空头补回 0.20，净亏 0.30 币。',['久期5多头','−0.50','价格下降，持有长久期债券会受损。'],['久期2空头','0.20','卖空一方从这笔跌价里获益。'],['组合','−0.30','这根柱是合计数，别再重复加回。']],
'6-88':['fork','拟合整条初始利率曲线','哪项给 Hull–White 额外的逐期限校准能力？','3','常参数只有几个调节旋钮。漂移中的 θ(t) 可以随期限调整，同时保留均值回复。',['噪声类型','高斯','两个模型都能用高斯噪声。'],['偏差反馈','−ar','两个模型都可让利率向目标回落。'],['漂移截距','θ(t)','可调的是时间函数，能贴合整条初始曲线。']],
'7-1':['bars','举例 n＝16，每轮查箱数','哪些轮次合在一起，恰好比最后一轮少查一个箱子？','1234','前四轮共 15，加上最后一轮 16 就是 31。翻倍数列总和是 2n−1，耗时按线性增长。',['第一轮','1','从一个开始，补齐最后那一格。'],['第二轮','2','一加二，离下一轮只差一个。'],['第三轮','4','加到这里累计七个箱子。'],['第四轮','8','加上八个，累计变为十五个。'],['末轮','16','这是比较基准，一轮就超过目标。']],
'7-2':['path','异或交换的四帧快照','哪些时刻 x 存着最初两个数的异或结果？','23','5 和 12 异或得 9。第二步只覆盖 y，所以这时 x 还是 9，y 已经是 5。',['起点','(5,12)','这时两个寄存器都保留原值。'],['写x','(9,12)','0101 和 1100 异或成 1001。'],['写y','(9,5)','用 9 异或 12 得到 5，左边未动。'],['再写x','(12,5)','最后才从 9 异或 5 还原出 12。']],
'7-3':['rack','已留下首个 2，继续扫描剩余五格','从左往右，哪些位置还要写入去重后的前缀？','25','每次只同最后保留值比较。第 3 格写入 4，第 6 格写入 9，留下 2、4、9。',['第2格','2','与已经保留的首项相同，跳过。'],['第3格','4','货号刚从 2 变为 4，首次出现。'],['第4格','4','刚刚保留过 4，无需重复写入。'],['第5格','4','读指针前进，最后保留的还是 4。'],['第6格','9','进入新货号，写指针才再前进。']],
'7-4':['path','用霍纳法算多项式，x＝2','哪几步乘完 2 后，还要做减法？','24','从 3 开始，每次先乘 2，再依次减 2、加 5、减 4。把起点也记上，得到 3、4、13、22。',['装入','3','先记下第一个数 3。'],['接二次项','3×2−2','3 乘 2 后减 2，得到 4。'],['接一次项','4×2＋5','4 乘 2 后加 5，得到 13。'],['接常数','13×2−4','13 乘 2 后减 4，得到 22。']],
'7-5':['bars','五笔成交的滚动总额（币）','只看总额的增量，哪些柱子是窗口移动产生的变化？','23','旧价退出，新价加入，合计多 10 币。窗口仍有五笔，所以均价从 12 涨至 14。',['原账','60','这是变化前的五笔总额。'],['滑出','−9','最早九币退出，需要减去。'],['滑入','19','最新成交价十九币进入窗口。']],
'7-6':['bars','逆序插入，首尾配对的右移次数','哪些组都是由两轮相加得到 8 次，而非单独一轮？','123','1 配 7，2 配 6，3 配 5，剩下正中间的 4。三组八次加四次，共 28 次右移。',['第2和8箱','8','第二箱挪一个，第八箱挪七个。'],['第3和7箱','8','两次分别挪二和六，合为八。'],['第4和6箱','8','三次加五次也是一整组。'],['第5箱','4','正中这一轮单独留着，别算两次。']],
'7-7':['path','16 箱合并，卡面为组数乘组长','哪些层有至少四组，每层却仍需写 16 次？','12','每合并一层，组数减半，每组箱数翻倍。四层各写 16 次，共写 64 次。',['第一层','8×2','八个小组，每组写两次。'],['第二层','4×4','四个小组恰好达到组数要求。'],['第三层','2×8','写入仍有十六次，但只有两组。'],['第四层','1×16','最后只剩一个完整的大组。']],
'7-8':['share','第 3 至 7 名中最先成为基准的概率','先抽中哪些名次，会让第 3 和第 7 名从此分开？','234','中间三位先当基准，两端就无缘比较。只在两端之一先抽中时能直接比较，概率 2/5。',['第3名','20%','左端亲自当基准，会接触右端。'],['第4名','20%','左端独处低侧，右端留在高侧。'],['第5名','20%','正中一刀，把两个目标切开。'],['第6名','20%','右端进入高侧，再碰不到左端。'],['第7名','20%','右端当基准会立刻比较左端。']],
'7-9':['rack','洗牌进行到 i＝4','从当前五个位置中，哪些仍是本轮可抽取的来源？','1234','前四个位置等可能，自己也能抽中。指定排列的各轮机会相乘为 1/120。',['位置1','票甲','第一格一直处在候选前缀里。'],['位置2','票乙','第二格仍能和第四格交换。'],['位置3','票丙','还没固定，抽中的机会也是四分之一。'],['位置4','票丁','允许自交换，才能原地留下。'],['位置5','票戊','上一轮已经定好，不再参与。']],
'7-10':['path','把消息 3 留到第 8 条','哪些卡只计算“已经选中以后，不被换掉”的机会？','234','后面几段约分得 3/8。还要乘最初选中消息 3 的机会 1/3，最终为 1/8。',['读到3','1/3','这是刚选中它的一步。'],['读到4','3/4','第四条以四分之一替换，所以保留三份。'],['读5至6','4/5 × 5/6','连续两次都没换掉原来的消息。'],['读7至8','6/7 × 7/8','最后两道保留关口也要一起通过。']],
'7-11':['share','找轻重两端的比较次数','分完 A、B 组以后，哪几块是各自扫描花掉的次数？','23','首轮比较 8 次分轻重，各组首箱直接当纪录，各需再比 7 次，合计 22 次。',['配对','8','先把十六个箱子按对分流。'],['找最轻','7','A 组首箱作纪录，余七箱逐个挑战。'],['找最重','7','B 组也是八箱，只用七次比较。']],
'7-12':['path','首盏亮灯在 33 至 64 之间','若接下来查 48 号发现是暗灯，哪些区间还可能包含首盏亮灯？','34','48 号仍暗，前半段全排除，后半段还剩 16 个位置。再对半查四次就够了。',['第一区','33～40','比已知暗灯更早，必然全暗。'],['第二区','41～48','48 本身也暗，这段一并划去。'],['第三区','49～56','第一盏可能就在暗灯的下一位。'],['第四区','57～64','就算直到 64 才亮，也符合记录。']],
'7-13':['rack','报价表右上角为 63，目标 50','已知行列严格递增，图中哪些位置一定比 50 大？','134','右上角是最右列的最小值，这一列都可以划掉。左边只知道小于 63，仍要继续查。',['右上角','第1行第6列','直接读到 63，已经大于目标。'],['左邻','第1行第5列','左边较小，恰好可能是 50。'],['下邻','第2行第6列','同列往下更大，必定超过 63。'],['右下角','第6行第6列','右列末尾更不可能降到 50。']],
'7-14':['bars','以大 n 估算朴素递归耗时（秒）','估算第 n＋1 项时，直接触发哪两棵子树？','23','本次调用耗时相对很小，两棵子树约占 50 和 30.9 秒，合计约 81 秒。',['n−2','19.1','这是更深层的任务，已被子树包含。'],['n−1','30.9','较小子树，比下一项少一个黄金比因子。'],['n','50','较大子树，已知需要五十秒。'],['n＋1','80.9','这是要估算的总时间，不能重复计入。']],
'7-15':['bars','前五天的单日净收益（币）','只在这五天里，点出总收益最大的连续一段，亏损日也要保留。','234','留下中间的 −2 才能连起 5 和 6，合计 9。后两天即使接着算，最佳值也没超过它。',['第1天','−3','负开头拖累后续，第二天重新开始。'],['第2天','5','这笔五币给后面垫起正的起点。'],['第3天','−2','亏两币仍有三币，继续保留整段。'],['第4天','6','接上之前三币，冲到最高九币。'],['第5天','−8','再拖一天就只剩一币，峰值已过。']],
'7-16':['rack','二进制小票，挑出 2 的非负整数次幂','哪些数大于零，且与自身减一按位与后为零？','235','按位与会抹去最右边的一个 1。正数刚好被清空，说明原先只有一个 1。',['零','0000','零没有任何亮位，要先排除。'],['一','0001','最低位单独亮着，对应 2 的零次幂。'],['四','0100','减一成 0011，没有重叠亮位。'],['六','0110','与 0101 相与，仍留下 0100。'],['八','1000','最高亮位被清掉，余下全是零。']],
'7-17':['bars','示例每箱 5 币，柱高按贡献带符号','只选两根柱相加，怎样用一次左移和一次减法算出七箱价？','14','把 5 左移三位，得到八箱的 40。减回一箱 5，留下 35，恰好七箱。',['左移三位','40','乘上八，是减法左边的总额。'],['左移两位','20','只得到四箱，减一箱还剩三箱。'],['左移一位','10','只得到两箱，还不够作起点。'],['扣原值','−5','从八箱中退回一箱。']],
'7-18':['bars','柱子越高，抛硬币的结果越多','抛几次硬币，能让中奖率恰好是 5/16？','34','抛 4 次，16 种结果里挑 5 种中奖。抛 5 次，32 种里挑 10 种也行。最少抛 4 次。',['抛2次','4','4×5/16＝1.25，没法挑出 1.25 种结果。'],['抛3次','8','8×5/16＝2.5。不能只让半种结果中奖。'],['抛4次','16','16 种结果一样可能，挑出 5 种中奖，概率正好是 5/16。'],['抛5次','32','32 种结果里挑 10 种中奖，10/32 约分就是 5/16。']],
'7-19':['share','两枚硬币，一轮的四种结果','哪些结果会让这一局马上结束，不用再抛？','123','能结束的三种结果机会相同，只有正正中奖，所以最终胜率为 1/3。',['正正','25%','两枚都是正面，马上中奖。'],['正反','25%','一正一反，直接出局。'],['反正','25%','顺序换了，仍是一正一反。'],['反反','25%','两枚都是反面，这一轮不算，重新抛。']],
'7-20':['bars','检测器能显示多少种亮灭组合','哪些数量的检测器够给 700 个航标各编一个不同的号？','34','每加一盏灯，编号数翻倍。九盏只有 512 种，十盏有 1024 种，所以最少要十盏。',['8盏','256','只能区分 256 个位置。'],['9盏','512','还差 188 个编号才能分清。'],['10盏','1024','第一次超过七百，足够一一编号。'],['11盏','2048','也够用，但比最少数量多一盏。']],
'7-21':['bars','四条模拟路径的到期鱼价（币）','按 40 币买鱼，哪些情况下行权能赚钱？暂不计买券成本。','34','每条路径先算能收到的钱，再平均。四笔是 0、0、1、10，平均 2.75，折回今天约 2.64 币。',['路径甲','30','市价只要 30，不必花 40。'],['路径乙','37','直接买更便宜，放弃行权。'],['路径丙','41','花 40 得到值 41 的鱼，差价一币。'],['路径丁','50','花 40 买，省下十币。']],
'7-22':['path','把均匀随机数变成潮位','哪一步把方差从 1 调到 9？','2','先找出 U 对应的标准正态分位数。乘 3 后方差变成 9，加 12 只把均值移到 12。',['查分位数','Z＝Φ⁻¹(U)','先得到均值零、方差一的正态变量。'],['放大','3Z','每个偏差都放大三倍，平方就放大九倍。'],['平移','12＋3Z','大家一起加十二，彼此距离没变。']],
'7-23':['line','目标密度 f(x)＝2x，顶线高度为 2','图中哪些 x 的接受概率超过一半？','34','把曲线高度除以顶线高度，就是接受概率。原题 x＝0.7 时，1.4 除以 2 得 70%。',['x＝0.25','0.5','高度只有顶线的四分之一。'],['x＝0.5','1','刚好一半，还没超过。'],['x＝0.75','1.5','高度占满四分之三，超过一半。'],['x＝1','2','曲线碰到顶线，抽到这个值就接受。']],
'7-24':['bars','独立航线数增加后，均值的标准误','哪些总条数能让标准误降到 0.2 或更低？','34','标准误随样本数的平方根缩小。要缩成三分之一，条数就得从 4096 增到九倍。',['4096条','0.6','这是原来的精度，还差得远。'],['16384条','0.3','条数变四倍，误差才减半。'],['36864条','0.2','九倍样本，正好达到目标。'],['65536条','0.15','十六倍样本，误差降到原来的四分之一。']],
'7-25':['bars','两份收益相加，方差怎么变？','若把相关系数从 −0.5 改为零，哪些贡献仍保持原值？','12','各自的方差仍是 16。负相关原本扣掉 16，所以原题的和方差是 16，平均值方差为 4。',['X 的方差','16','只改变相关性，X 自己的波动不变。'],['Y 的方差','16','Y 自己的标准差也还是 4。'],['两倍协方差','−16','不再相关，这项会从负十六变成零。']],
'7-26':['line','横标是原数，纵轴是标准化后的数','哪些原数离均值 3 恰好两个标准差？','15','一个标准差是 2，两个就是 4。原来的 7 比均值高 4，标准化后就在正 2 的位置。',['原数−1','−2','低于均值四个单位，向左两格。'],['原数1','−1','只低了两单位，是一个标准差。'],['原数3','0','正好在均值上，标准化后为零。'],['原数5','1','高出两个单位，只够一个标准差。'],['原数7','2','高出四个单位，向右两格。']],
'7-27':['bars','两张券的三种价格（币）','要判断参考券估低了多少，该比较哪两根柱？','23','参考券少算了 0.5 币。按八成补回 0.4 币，目标券就从 13.4 调到 13.8。',['目标券模拟','13.4','等找到误差后，才调整这个数。'],['参考券模拟','9.5','这是用同一批路径算出的参考价格。'],['参考券理论','10','这是已知的正确价格，拿它作比较。']],
'7-28':['path','让风暴更常出现在模拟里','哪两步能说明为何一条风暴样本只算原赔款的十分之一？','12','模拟中风暴出现得多了十倍，每次只记 10 币。平均赔款仍是 20% 乘 10，等于 2 币。',['原概率','2%','原来平均每百条只有两条遇到风暴。'],['抽样概率','20%','现在每百条平均有二十条，频率翻了十倍。'],['原赔款','100 币','这个数决定赔多少，不决定出现频率。']],
'7-29':['line','现货价每次加 2，纵轴为期权估价','要算中点的斜率，中心差分直接用哪两个点？','13','现货涨了 52−48＝4，期权涨了 6.2−4.2＝2。两端算出的斜率就是 2÷4＝0.5。',['现货48','4.2','在中点左侧两币，作为起点。'],['现货50','5','这是求斜率的位置，算两端差时不用它。'],['现货52','6.2','在中点右侧两币，与左端对称。']],
'7-30':['bars','圆内外的标记数','估算落在圆里的比例，做一次除法要取哪两个数？','13','圆内有 1566 个，总数 2000，比例为 0.783。正方形面积是 4，乘回来得到 π 约为 3.132。',['圆内','1566','这是要统计的标记，放在分子。'],['圆外','434','只用圆外数作分母，就成了内外之比。'],['全图','2000','总数包括圆内外，放在分母。']],
'7-31':['line','当前三个相邻点的温度','哪些点的温度比中间低，会让中间降温？','13','左边比中间低 4 度，右边比中间低 8 度。中间降了 (4＋8)÷4＝3 度，从 12 度降到 9 度。',['左点','8','左边比中间低 12−8＝4 度，让中间降了 1 度。'],['中点','12','中间现在是 12 度，左右两点都要跟它比。'],['右点','4','右边比中间低 12−4＝8 度，让中间降了 2 度。']],
'7-32':['bars','空间间距减半，各量变为原来的几倍？','要保持 Δt/Δx² 不变，哪些量应变为原来的四分之一？','23','间距减半，间距的平方就只剩四分之一。分子 Δt 也要按同样比例缩小。',['间距','0.5','这是原长度的一半，还没平方。'],['间距平方','0.25','一半乘一半，分母变成四分之一。'],['时间步长','0.25','分子和分母要缩小相同倍数。'],['比值','1','比值仍是 0.4，和原来相比是一倍。']],
'7-33':['fork','卡片依次写当前层和下一层的权重','哪些方法会用到还没算出的下一层温度？','23','只要用到下一层的温度，就要解方程。新旧各占一半的是 Crank–Nicolson 格式。',['前向欧拉','1 和 0','只看已有的温度，可以直接往前算。'],['后向欧拉','0 和 1','只看新温度，它还未知。'],['两层平均','1/2 和 1/2','旧温度只占一半，还得求新温度。']],
'7-34':['bars','输入足够大时，柱高是耗时除以 n²','哪些比值符合题目给出的上下界？','234','除以 n² 后，比值始终在 3 和 7 之间。说明耗时按 n² 的量级增长，记作 Θ(n²)。',['甲','2','低于下限三，跑得比条件允许的快。'],['乙','3','恰好压在下界，允许相等。'],['丙','5','在两条界线中间，符合要求。'],['丁','7','正好碰到上界，也符合要求。'],['戊','8','超过了题设允许的最大倍数七。']],
'7-35':['bars','举例五张票，柱高是找到前共查几张','每个位置机会相同。目标在哪几张时，检查次数会超过平均？','45','五个位置平均查三张。一般地，首尾次数相加为 n＋1，平均就是 (n＋1)/2。',['首张','1','第一眼就找到了，只查一次。'],['第二张','2','比平均少查一张。'],['第三张','3','正好等于平均次数。'],['第四张','4','要比平均多查一张。'],['末张','5','必须看到最后一张才能停。']],
'7-36':['fork','举例 n＝8，各层合并步数从上到下排列','哪种方法在每一层花的总步数都一样？','2','每次按问题大小合并，下一层虽然每组减半，组数却翻倍。所以每层都用 n 步。',['每次一步','1、2、4','组数翻倍，每层步数也翻倍。'],['按组长','8、8、8','各组合在一起总有八个元素。'],['按组长平方','64、32、16','组长减半使每组只花原来的四分之一。']],
'7-37':['path','举例在 16 个船号里查找','查过中点还剩 8 个。一直对半查到最后一项，还会依次剩几个？','345','每次只查有可能的一半，直到只剩一个。规模每次至少减半，所以只需对数次查找。',['起步','16','一开始还没排除任何船号。'],['查过一次','8','这是题设给出的当前规模。'],['再查一次','4','八个里排除至少一半。'],['第三次后','2','四个还可分成两半，只查其中一半。'],['第四次后','1','只剩最后一个船号需要核对。']],
'7-38':['path','举例从 x＝5、y＝12 开始','哪些时刻 y 已经装着原来的 x？','34','先用和减去原来的 y，拿回 5。再用和减去 5，拿回 12，两个位置就交换了。',['开始','(5,12)','右边还是原来的十二。'],['写入和','(17,12)','只改了左边，右边没动。'],['和减12','(17,5)','十七减十二，右边得到五。'],['和减5','(12,5)','最后只更新左边，右边保留五。']],
'7-39':['path','用霍纳法算三次多项式','在哪几步要把已有结果乘一次 x？','234','最高次系数直接存入。以后每读一个系数就乘一次，再加这个系数，结果可以写回原位置。',['读a₃','装入 a₃','第一个数直接存，不用乘。'],['读a₂','乘 x 加 a₂','把最初的系数乘一次 x。'],['读a₁','乘 x 加 a₁','上一步结果乘 x 后再加一次项系数。'],['读a₀','乘 x 加 a₀','最后一次乘 x，再加常数。']],
'7-40':['rack','五条报价，算连续三条的均价','哪些位置能作为一个完整窗口的起点？','123','第一组看第 1 到 3 条，最后一组看第 3 到 5 条。每次只删最旧一条，加最新一条。',['第1条','还剩5条','第一个窗口用前三条。'],['第2条','还剩4条','去掉第一条，加上第四条。'],['第3条','还剩3条','刚够放下最后一组。'],['第4条','还剩2条','只剩两条，凑不齐三个报价。'],['第5条','还剩1条','单独一个数不能输出。']],
'7-41':['rack','举例价格从左到右是 4、1、3','哪些价格对在排序时需要让左边的箱子右移？','12','左贵右便宜就要右移一次。随机摆放时每对只有一半机会左贵，全倒序时每对都得挪。',['前两箱','4 和 1','插入 1 时，4 要往右挪一格。'],['首尾箱','4 和 3','再插入 3 时，4 还得往右挪。'],['后两箱','1 和 3','1 已在 3 左边，不需要让位。']],
'7-42':['bars','八个数做归并排序，每层写入总数','哪些层至少要合并两组，但总写入次数与最后一层相同？','12','无论原来排得怎样，每层都要写完八个数。一般有约 log₂n 层，每层处理 n 个。',['四组合并','8','四组各写两个，合计八次。'],['两组合并','8','两组各写四个，仍是八次。'],['一组合并','8','这是最后一层，只合并一组。']],
'7-43':['bars','五个不同的数，柱高为分组后较大一边的个数','选哪个名次当基准，会让下一轮剩下整整四个数？','15','每次选到最小或最大值，都只能排定一个数。一直这样选，就要比较 n(n−1)/2 次。',['第1名','4','其他四个数全都比它大。'],['第2名','3','较小的一边已经分走一个。'],['第3名','2','两边各两个，分得最均匀。'],['第4名','3','右边还留着一个更大的数。'],['第5名','4','另外四个全在较小的一边。']],
'7-44':['fork','三种洗牌规则','哪些能让每种排列的机会完全一样？','13','独立抽连续随机数再排序，或每轮从剩下的票中等概率选，都很公平。直接交换更省时间。',['抽号排序','独立均匀抽号','连续号码几乎不会撞号，谁排前都一样。'],['禁止原位','必须和别人换','最后一张无法原地留下，少了一些排列。'],['逐位交换','允许抽到自己','每一步都可选中指定的票，概率乘积相等。']],
'7-45':['bars','17 个箱子，按操作统计比较次数','每对分好轻重以后，还要做哪些比较？','34','首箱直接当两项纪录。剩下八对，每对先比一次，再各比两项纪录，共 24 次。',['记首箱','0','第一个箱子直接记下，不需要比较。'],['对内比','8','这一步用来分轻重，已做完。'],['比最轻','8','每对挑轻的挑战最轻纪录。'],['比最重','8','每对重的只需与最重纪录比。']],
'7-46':['path','查灯记录，找到首个亮灯的范围','只保留两次结果，要把候选范围缩得最小，留下哪两次？','45','最后一次暗灯是 8，第一次看到亮灯是 16，所以第一盏亮灯在 9 到 16 之间。',['第1盏','暗','第八盏都没亮，第一盏当然也暗。'],['第2盏','暗','知道后面的暗灯，就不必保留这条。'],['第4盏','暗','还能把暗灯的边界再往后推。'],['第8盏','暗','这是最后一盏确认过的暗灯。'],['第16盏','亮','第一次查到亮灯，右边界确定了。']],
'7-47':['rack','举例用反复平方算 M¹³','哪些矩阵幂各取一次相乘，刚好得到 M¹³？','134','13＝8＋4＋1。用平方连续算出二次、四次、八次幂，再选需要的相乘，省去逐次乘法。',['一次','M','十三是奇数，需要这一份补一。'],['二次','M²','其余三项已经凑够十三。'],['四次','M⁴','从十三扣去八和一，还差四。'],['八次','M⁸','其余全部相加也只有七，必须有八。']],
'7-48':['line','第 2 到 6 天，纵轴为累计收益（币）','按时间顺序找两点，让后一个数减前一个数最大。','14','第 5 天累计 6，减去第 2 天累计的 −3，得到 9。第 2 天已经扣掉，所以从第 3 天开始赚。',['第2天','−3','后面涨到 6，起点够低。'],['第3天','3','从这里算到第 5 天只能多 3。'],['第4天','1','虽然下降了，仍比第 2 天高。'],['第5天','6','从第 2 天到这里上升了 9。'],['第6天','−4','这是最后一天，后面没机会再涨。']],
'7-49':['fork','前面的位都相同，卡面写本位 U 和 p','只看这一位的大小，哪两种情况可以直接判输赢？','23','两数从高位往低位比，第一次不同就能决定大小。U 的位更小时判赢，机会正好为 p。',['同为0','0 和 0','还没分出大小，需要看下一位。'],['随机位小','0 和 1','第一次不同，U 较小，判赢。'],['随机位大','1 和 0','第一次不同，U 较大，判输。'],['同为1','1 和 1','这一位相同，继续比较后面各位。']],
'7-50':['bars','五盏灯的编号权重，按原题亮灯记录','哪些柱子的值应该加进故障编号？','1245','从右数第一盏值 1，之后每盏翻倍。亮灯对应 1、8、64、256，相加就是 329。',['第1盏','1','最右一位亮，指数从零开始。'],['第4盏','8','第四位亮，加上二的三次方。'],['第6盏','32','第六盏没有亮，不加这一份。'],['第7盏','64','第七位亮，权重是六次方。'],['第9盏','256','最左的亮位贡献二的八次方。']],
'7-51':['rack','到期股价公式里的指数','如果只把期限 T 翻倍，固定同一个 Z，哪些项也直接翻倍？','12','利息和方差修正都乘 T，随机波动只乘 √T。算出指数后，再取指数函数乘今天股价。',['利息','rT','利率固定，计息时间翻倍。'],['方差修正','−σ²T/2','同样按年累加，负值的绝对值翻倍。'],['随机波动','σ√T Z','固定 Z 时，前面的系数只变为 √2 倍。']],
'7-52':['fork','接受了一个正数 X，再从 (0,1) 均匀抽 U','要补回正态分布的另一半，哪些规则能让正负各占一半？','13','接受后的 X 只覆盖正半边。用独立的公平选择决定正负，两边就会对称。',['规则甲','U＜0.5 时取负','均匀数有一半机会小于 0.5。'],['规则乙','U＜0.2 时取负','只有两成会落在负半轴。'],['规则丙','U＞0.5 时取负','换成大于一半，负号机会仍是一半。']],
'7-53':['path','100 条独立路径的平均收益','哪一步要把方差除以 100 的平方？','2','每条方差是 25，加起来是 2500。和除以 100，方差除以一万得 0.25，开方得标准误 0.5。',['收益相加','100×25','路径独立，相加时方差直接加。'],['改成均值','总收益除以100','收益缩小百倍，偏差的平方缩小万倍。'],['求标准误','给方差开方','这一步只把平方单位还原。']],
'7-54':['rack','原路径的两次冲击是 0.6 和 −1.2','要让两次冲击分别反向，第二条路径该用哪一张？','2','把每个数都取相反数。正态分布左右对称，单条路径仍符合要求，两条路径的收益有机会互相抵消。',['甲','0.6，1.2','只翻转了第二次冲击。'],['乙','−0.6，1.2','两次都翻转，大小和次序不变。'],['丙','−1.2，0.6','仅仅调换了出现的次序。']],
'7-55':['fork','用 1024 个 Sobol 点做一次模拟','哪些做法能利用点铺得均匀的特点，又不误把它们当作独立样本？','13','点铺得均匀，有机会减少误差。要看结果有多稳定，可把整套点独立随机化多次，再比较各次估计。',['定价','整套取平均','可以用整套点来估算平均支付。'],['算误差','套独立样本公式','位置彼此有关，不能按独立样本计算。'],['重复实验','每套独立随机化','可比较不同套的平均值差多少。']],
'7-56':['path','举例还有三个月到期，按剩余时间排网格','只靠到期支付规则，就能填满哪一层的所有内部格子？','1','到期时每个股价能拿多少钱都写在合同里。先填剩余时间为零的一层，再一层层算回今天。',['到期日','剩0个月','不用预测，直接按合同算支付。'],['到期前一月','剩1个月','要用第一层和边界值来推算。'],['到期前两月','剩2个月','还需沿着剩余期限继续算。'],['今天','剩3个月','这是最后想求的价格，不能直接填。']],
'7-57':['rack','后向欧拉，内部点从 12 变到 v','算右边的空间差分，应该用哪三个格子？','134','后向欧拉用下一层温度。左右两端为零，中间用 v，所以 v−12＝−2v，解得 v＝4。',['新左端','0','左边界在新时刻仍固定为零。'],['旧中点','12','旧值只用来算前后温差。'],['新中点','v','虽然未知，也要用它算空间差分。'],['新右端','0','右边界和新中点属于同一层。']],
'7-58':['bars','改变空间格数、时间步数后，Δt/Δx² 是多少？','哪些调整没有超过稳定上限 0.5？','234','空间格数翻倍会让比值扩大四倍。时间步数也增到四倍，就能把比值调回原来的 0.3。',['空间两倍','1.2','间距减半，平方后只剩四分之一。'],['时间两倍','0.15','时间步长减半，比值跟着减半。'],['时间四倍','0.075','时间步长只剩四分之一，更小了。'],['空间×2时间×4','0.3','分子分母都除以四，比值没变。']],
'7-59':['bars','举例 n＝8，每层总步数','哪些层还有拆分与合并的工作？','123','三层分别花 64 的三倍、两倍和一倍。一般要把 1 到 log₂n 相加，再乘 n²。',['规模8','192','一个大任务，花 64×3 步。'],['规模4','128','四个任务，每个花 16×2 步。'],['规模2','64','十六个任务，每个花 4 步。'],['规模1','64','六十四个小任务直接结束，不再拆分。']],
'7-60':['share','读到第四条后，四条消息要机会相同','哪几块合起来，是这次不替换手里消息的概率？','123','不替换时，留下的一定是前三条之一，合计占 3/4。所以第四条以 1/4 的概率替换。',['消息一','25%','它必须在前三条选完时就留在手里。'],['消息二','25%','第二条也只能靠这次不换才留下。'],['消息三','25%','上一条若要留住，也得拒绝第四条。'],['消息四','25%','这是替换发生时才留下的新消息。']],
'7-61':['share','从右上角一路查到左下角，按访问格数分组','哪些格子是移动后才看到的？','23','在表里最多往左走 11 步，往下走 7 步。别忘了起点也看过，所以共查 19 格。',['起点','1','第一格直接看到，不用先走一步。'],['向左走','11','十二列之间只有十一个间隔。'],['向下走','7','从第一行到第八行，共走七步。']],
'7-62':['line','三天的累计收益（币）','在哪几天，程序先更新最小值会让当天累计值减去自己？','234','每天都比之前低，先更新就会算出三个零。必须至少选一天，所以最好的选择是第二天亏 2 币。',['开始','0','初始记录，还没计算哪一天的收益。'],['第一天','−8','低于起点零，程序算成 −8 减 −8。'],['第二天','−10','再创新低，又会把当天损失抹掉。'],['第三天','−15','仍然最低，先更新就又得到零。']],
'7-63':['bars','决定今天行不行权，可比较哪些金额（币）？','哪些金额在今天就能作为两种选择的价值来比较？','13','今天行权得 6。等一天平均只得 5，所以选 6。算出 8 是因为偷看了明天的结果。',['立即行权','6','今天就能确定拿到六币。'],['预知未来','8','这是先看明天结果再选的平均值。'],['等到明天','5','零和十机会相同，平均是五币。']],
'7-64':['bars','用起点斜率估算 Φ(0.1)','要相加得到下一点的估计值，应该取哪两根柱？','13','向右走 0.1，函数约增加 0.1×0.399＝0.0399。再加起点 0.5，得到 0.5399。',['起点','0.5','已经有的函数值要保留。'],['斜率','0.399','每单位上升多少，还要乘步长。'],['增加量','0.0399','这才是走完这一步多出的部分。']],
'7-65':['line','密度比的指数 −x²/2＋x','哪一个位置决定了放大倍数 M 的最低要求？','3','把指数改写成 1/2−(x−1)²/2，最高点在 x＝1。此处的密度比最大，约为 1.315。',['x＝0','0','这里只看到了起点，还能再高。'],['x＝0.5','0.375','往右走到一，指数还会上升。'],['x＝1','0.5','平方项正好为零，指数取到最大值。'],['x＝1.5','0.375','过了峰顶，指数已回落。'],['x＝2','0','和起点一样高，低于中间的峰。']],
'7-66':['bars','两次支付不同时，估计值为 1/(2h)','哪些步长下，单次非零估计值至少为 5？','34','步长越小，出现不同支付的机会越少，一旦出现数值却更大。方差为 1/(2h)−1。',['h＝0.4','1.25','一除以 0.8，还不到二。'],['h＝0.2','2.5','一除以 0.4，只到目标的一半。'],['h＝0.1','5','分母为 0.2，恰好达到五。'],['h＝0.05','10','分母又减半，估计值翻倍到十。']],
'7-67':['rack','中点旧值为 12，新值为 v，两端都是零','哪两张卡应该先取平均，再乘 0.5？','13','把旧层的 −24 和新层的 −2v 平均后乘 0.5，得 v−12＝−6−0.5v，所以 v＝4。',['旧层差分','0−2×12＋0','用旧中点算得 −24。'],['前后温差','v−12','这是要算出的变化，放在等号另一边。'],['新层差分','0−2v＋0','用新中点再算一次，得到 −2v。']],
});

;
window.CatLensExtra={
'lab-2':['path','1、3、8、12 分钟的四只猫过桥','哪几趟要带灯回来？','24','两只慢猫一起过，只花 12 分钟。让两只快猫各送一次灯，合计 3＋1＋12＋3＋3＝22 分钟。',['第 1 趟','1 和 3','快猫先过桥，留一只在对岸。'],['第 2 趟','1','最快的猫带灯回来。'],['第 3 趟','8 和 12','两只慢猫同行，只算较慢的 12 分钟。'],['第 4 趟','3','这只猫一直在对岸等着接灯。'],['第 5 趟','1 和 3','最后两只一起过，灯不用再送回来。']],
'lab-3':['line','周长 24，比较长方形的面积','哪些宽度能让面积超过 34？','234','宽和高加起来是 12。两边越接近，面积越大。6×6＝36 最大。',['宽 4','32','高 8，面积是 4×8。'],['宽 5','35','高 7，比 34 多 1。'],['宽 6','36','两边相等，6×6 最大。'],['宽 7','35','和宽 5、高 7 的面积相同。'],['宽 8','32','高只剩 4，面积又回到 32。']],
'lab-4':['bars','平均每 10 箱卖多少钱（币）','哪种鱼带来的收入最多？','2','5 条卖 2 币，4 条卖 6 币，1 条卖 16 币。合计 50 币，每箱平均 5 币。',['沙丁鱼','10','数量最多，但每条只卖 2 币。'],['红鲷鱼','24','4 条各卖 6 币，合计 24 币。'],['黄金鱼','16','虽然最贵，平均 10 箱只有 1 条。']],
'lab-5':['line','每次走一格，公平硬币的胜率','从哪些格子出发，赢的机会超过一半？','34','从 0 到 5 有五步。每往前一格，胜率多 20 个百分点。第 2 格就是 40%。',['第 1 格','20%','离输只差一步。'],['第 2 格','40%','起点在全程的五分之二处。'],['第 3 格','60%','比走完全程的一半多了半格。'],['第 4 格','80%','再向前一步就赢，退一步也还有机会。']],
'lab-6':['bars','明天的两种鱼价，单位为币','要让两种结果相差 4 币，选哪两个价格？','24','半箱鱼在两种情况下正好差 4 币。再借 3 币，就能把 7 和 3 同时减到 4 和 0。',['涨后一箱','14','一整箱会让两边差 8 币。'],['涨后半箱','7','半箱值 14÷2＝7 币。'],['跌后一箱','6','一整箱配一整箱，差距太大。'],['跌后半箱','3','半箱值 6÷2＝3 币。']],
'lab-7':['bars','第 3 到第 7 天每天的利润','从第 3 天开始，连租到赚得最多。哪些天要租？','1234','第 4 天虽亏 2 币，后两天能赚 7 币。第 3 到第 6 天合计赚 10 币，第 7 天就该停了。',['第 3 天','5','先赚 5 币。'],['第 4 天','−2','连续租，不能跳过这天。'],['第 5 天','4','赚回 4 币，合计 7 币。'],['第 6 天','3','再赚 3 币，合计 10 币。'],['第 7 天','−9','这天亏 9 币，第 8 天赚 6 币也补不回。']],
'trade-0':['share','平均每 10 箱卖 50 币','哪两种鱼贡献的收入加起来是 40 币？','23','每种鱼的售价乘上预计条数，再把钱加起来。50 币分到 10 箱，每箱 5 币。',['沙丁鱼','10','5 条，每条 2 币。'],['红鲷鱼','24','4 条卖 24 币，还差 16 币。'],['黄金鱼','16','1 条卖 16 币，正好补足 40 币。']],
'trade-1':['share','每 100 箱平均亮灯的箱数','哪些鱼不是黄金鱼，灯却亮了？','12','22 箱亮灯，里面 9 箱是黄金鱼。只看亮灯的箱子，黄金鱼占 9÷22，约 41%。',['沙丁鱼','5','50 箱中约有十分之一亮灯。'],['红鲷鱼','8','40 箱中约有两成亮灯。'],['黄金鱼','9','这 9 箱是真正的黄金鱼。']],
'trade-2':['share','两箱中只带走更贵的一条','哪几种情况能带走黄金鱼？','234','只要一箱有黄金鱼就行。两箱都没有的概率是 80%×80%＝64%，所以有黄金鱼的概率是 36%。',['都没有','64%','两箱都没开到黄金鱼。'],['仅第一箱','16%','第一箱开到，第二箱没有。'],['仅第二箱','16%','第二箱更贵，拿第二箱。'],['两箱都有','4%','可以拿一条，这种情况只算一次。']],
'trade-3':['bars','第二网捞到的鱼值几币','再捞一次平均值 5 币。第二网哪些鱼值得直接留下？','23','放回就只能拿第三网的鱼。现在能拿到超过 5 币，就直接留下。',['沙丁鱼','2','现在只值 2 币，还不如再捞。'],['红鲷鱼','6','6 比 5 多 1，收网。'],['黄金鱼','16','已经拿到最贵的鱼了。']],
'trade-4':['line','示例航线，每拍后船在哪格','这次要看哪一拍的位置？','4','这张票只看最后一拍。途中到过第 8 格也没用，最后停在第 6 格就拿不到鱼。',['第 1 拍','7','还有三拍，先别结算。'],['第 2 拍','8','虽然到了第 8 格，但还没收网。'],['第 3 拍','7','还得再走一步。'],['第 4 拍','6','收网时在第 6 格，这次没拿到鱼。']],
'trade-5':['fork','四拍内碰过第 8 格就算赢','从第 6 格出发，哪些路线能碰响铃？','124','前两拍都上就赢，有 4 种走法。到最后才碰铃还有 2 种，共 6 种。',['上上下下','回到 6','第二拍到了 8，已经响过。'],['上下上上','停在 8','最后一拍刚好到 8。'],['上下上下','停在 6','来回走在 6 和 7 之间。'],['下上上上','停在 8','先退一步，再连上三步也能到。']],
'trade-6':['path','船从第 2 格出发','按图从左到右走，哪些位置还要继续抛硬币？','123','碰到 0 或 5 才结束。中途退到 1，还有机会走回 2。',['出发','第 2 格','起点不在两端。'],['下一步','第 1 格','退了一格，还没退到 0。'],['再上一步','第 2 格','回到起点，游戏继续。'],['又退两步','第 0 格','碰到下界，这次输了。']],
'trade-7':['bars','第一拍后，每百艘船平均有几艘','从第 2 格出发，哪些格子下一拍有船？','13','每次只走一格。胜率等于 0.4 乘第 1 格胜率，再加 0.6 乘第 3 格胜率。',['第 1 格','40','退一步的机会是四成。'],['第 2 格','0','这一拍不能留在原地。'],['第 3 格','60','进一步的机会是六成。']],
'trade-8':['bars','半箱鱼加现金，明天值几币','只看鱼，哪些柱子的差额刚好是 4 币？','13','鱼价差 8 币，半箱就差 4 币。两边再各减 3 币，正好得到 4 和 0。',['涨时的鱼','7','半箱值 14÷2＝7。'],['现金','−3','现金两边一样，算差额时会抵消。'],['跌时的鱼','3','半箱值 6÷2＝3。']],
'trade-9':['bars','保底价 12 币，比较两种鱼价','明天鱼价在哪种情况下，保底券才会赔钱给你？','1','鱼价跌到 8，保底券补 12−8＝4 币。涨到 16 时，用不上这张券。',['明天跌','8','低于 12，能领差价。'],['今天','12','这是今天的价格，明天才结算。'],['明天涨','16','比保底价还高，不用补。']],
'trade-10':['bars','鱼价到 15 币就发 3 币','如果按这几个价格结算，哪些能领到 3 币？','23','只看是否达到 15 币。刚好 15 币和涨到 20 币，都领 3 币。',['没到','10','还差 5 币才响铃。'],['刚到','15','到线就响，能领奖金。'],['超过','20','超过再多也只付 3 币。']],
'trade-11':['bars','鱼价上涨时，各项比下跌时多赚几币','哪两项正好互相抵消？','12','券多赚 6 币，就让鱼少赚 6 币。每箱涨跌相差 8 币，卖空 6÷8＝0.75 箱。',['手里的券','6','涨时领 6 币，跌时领 0。'],['卖空的鱼','−6','卖空四分之三箱，回购要多花 6 币。'],['现金','0','利率为零，现金不随鱼价变。']],
'trade-12':['bars','每 10 箱中，各种鱼平均能卖几币','哪两种鱼加起来能卖 42 币？','23','三种鱼合计卖 12＋24＋18＝54 币。平摊到 10 箱，每箱 5.4 币。',['沙丁鱼','12','6 条每条 2 币。'],['红鲷鱼','24','3 条每条 8 币，还差 18 币。'],['黄金鱼','18','1 条就能补上这 18 币。']],
'trade-13':['share','每百箱中，平均有几箱亮灯','哪两种鱼亮灯的箱数一样多？','13','黄金鱼少，但更容易亮灯。平均 18 箱亮灯，其中黄金鱼占 7 箱，约 39%。',['沙丁鱼','7','70 箱中有一成亮灯。'],['红鲷鱼','4','20 箱中有两成亮灯。'],['黄金鱼','7','10 箱中有七成亮灯。']],
'trade-14':['share','两箱一起开，只带走更贵的一条','哪些情况能拿到红鲷鱼？','23','都没黄金鱼的概率是 90%²，减去两条都是沙丁鱼的 60%²。红鲷鱼占 45%。',['两条沙丁鱼','36%','一条红鲷鱼也没有。'],['一红一沙','36%','不论先后，都拿红鲷鱼。'],['两条红鲷鱼','9%','随便选一条都行。'],['有黄金鱼','19%','另一条再好也要让给黄金鱼。']],
'trade-15':['bars','第二网的选择，单位为币','第三网平均值 6.4 币。现在捞到什么值得留下？','3','第二网的红鲷鱼只值 6 币。再捞平均多 0.4 币，所以只留黄金鱼。',['沙丁鱼','2','再捞一次平均能多 4.4 币。'],['红鲷鱼','6','6 比 6.4 少 0.4。'],['黄金鱼','16','16 币已经是最高价。']],
'trade-16':['fork','从第 6 格走六拍','哪些走法最后在第 8 格？','13','总共六拍，要多上两拍，就得四上两下。选两拍向下有 6×5÷2＝15 种选法。',['先上后下','上上上上下下','先到 10，再退两格到 8。'],['上下一样多','上下上下上下','三上三下，回到 6。'],['先下后上','下下上上上上','先退两格，再上四格，净前进两格。'],['只下一拍','下上上上上上','五上一下，多上四拍，停在 10。']],
'trade-17':['share','从 6 出发，六拍共 64 条路线','哪些路线能让铃铛响过？','123','在 8 或更高处收船的有 22 条。碰过 8 又退回去的还有 7 条，所以一共 29 条。',['停在 8','15','收船时就在铃铛旁。'],['高于 8','7','每次只走一格，一定经过 8。'],['碰过又退回','7','铃响过就算，退回也不影响。'],['从没到过','35','最高也只到 7。']],
'trade-18':['line','硬币公平，终点在 0 和 5','哪两格的胜率相加等于 100%，且相邻？','23','把航道左右翻转，2 和 3 正好交换。第 3 格赢的机会等于第 2 格输的机会。',['第 1 格','20%','和第 4 格互补，但不相邻。'],['第 2 格','40%','和第 3 格相邻，还差 60%。'],['第 3 格','60%','比第 2 格多 20 个百分点。'],['第 4 格','80%','相邻的第 3 格胜率是 60%。']],
'trade-19':['bars','退潮时，每往前一步，胜率能多多少？用第一步作单位','哪几步增加的胜率至少是第一步的两倍？','345','每往前一格，胜率的增量就乘 0.6÷0.4＝1.5。第三步是第一步的 2.25 倍。',['0 到 1','1','把第一步的增量定为 1。'],['1 到 2','1.5','只增加到 1.5 倍，还不到 2 倍。'],['2 到 3','2.25','1.5×1.5，第一次超过两倍。'],['3 到 4','3.375','把 2.25 再乘 1.5。'],['4 到 5','5.0625','最后一步增加得最多。']],
'trade-20':['bars','买入价约定为 10 币','哪种价格能让这张券明天拿到钱？','3','今天的 11 币只用来算买鱼的成本。明天涨到 16 才能赚 16−10＝6 币。',['今价','11','今天还不能用这张券。'],['明天跌','8','市价更低，没必要花 10 币。'],['明天涨','16','用 10 币买值 16 币的鱼。']],
'trade-21':['bars','卖空 0.75 箱鱼，比较明天的账户（币）','哪些数值是卖空的鱼本身在涨、跌时的价值？','13','涨时欠 12 币，跌时欠 6 币。放入 12 币现金，正好剩下 0 和 6 币。',['涨时的鱼','−12','涨到 16，买回要花 16×0.75。'],['涨时目标','0','这是券的付款，不是鱼的价值。'],['跌时的鱼','−6','跌到 8，买回要花 8×0.75。'],['跌时目标','6','保底价 14，市价 8，因此券赔 6。']],
'trade-22':['bars','鱼价达到 22 币就支付 7 币','试几个结算价，哪些能领到 7 币？','23','按原题，明天只会是 15 或 25。前者领 0，后者领 7。刚好 22 也算达到。',['跌后','15','还没到 22。'],['假设刚到','22','达到约定价就能拿 7 币。'],['涨后','25','超过 22，支付的仍是 7 币。']],
'trade-23':['bars','鱼价上涨时，各项比下跌时多赚几币','要让总收入不变，哪两项能互相抵消？','12','涨时券少付 3 币，鱼就要多赚 3 币。每箱差 12 币，所以买 3÷12＝0.25 箱。',['看跌券','−3','跌到 6 领 3 币，涨到 18 就领不到。'],['买四分之一箱','3','每箱多卖 12 币，四分之一箱多卖 3 币。'],['钱袋','0','两种情况下的现金一样多。']]
};

;
/* The source data are kept as printed strings. Scale only the numeric charts. */
(()=>{
'use strict';
const types={share:'组成图',bars:'柱形图',line:'折线图',path:'路线图',fork:'分支图',loop:'循环图',rack:'卡片图'};
const numeric=t=>['bars','share','line'].includes(t);
const clean=s=>s.normalize('NFKC').replaceAll('−','-').trim();
function parse(row){
 if(!Array.isArray(row)||row.length<8||row.length>10)return;
 const [type,title,ask,goal,summary,...parts]=row;
 const text=t=>typeof t==='string'&&t.trim();
 if(!Object.hasOwn(types,type)||![title,ask,goal,summary].every(text)||
    !parts.every(a=>Array.isArray(a)&&a.length===3&&a.every(text))||
    new Set(parts.map(a=>a[0])).size!==parts.length)return;
 const targets=parts.map((_,i)=>i+1).filter(i=>goal.includes(String(i)));
 if(!targets.length||targets.length===parts.length||goal!==targets.join(''))return;
 const graph={type,title,ask,goal,parts,targets,summary};
 if(numeric(type)){
  const vals=parts.map(p=>clean(p[1]));
  const percent=vals[0].endsWith('%');
  if(!vals.every(v=>v.endsWith('%')===percent&&/^[+-]?\d+(?:\.\d+)?%?$/.test(v)))return;
  const raw=vals.map(s=>s.replace('%',''));
  const places=Math.max(...raw.map(v=>v.split('.')[1]?.length||0));
  const values=raw.map(Number),factor=10**places;
  if(!Number.isFinite(factor)||values.some(v=>!Number.isFinite(v)||type==='share'&&v<=0))return;
  const units=values.map(v=>Math.round(v*factor));
  const total=units.reduce((a,b)=>a+b,0);
  if(type==='share'&&(!units.every(n=>Number.isSafeInteger(n)&&n>0)||!Number.isSafeInteger(total)))return;
  const sum=list=>String(list.reduce((a,n)=>a+units[n-1],0)/factor)+(percent?'%':'');
  Object.assign(graph,{values,sum,units,total});
 }
 return graph;
}
// Correct finds stay on the drawing. Inspecting completed parts never changes a result.
function round(graph){
 const found=new Set(),missed=new Set();
 let done=false,shown=false,active=0;
 function inspect(n){
  if(!Number.isInteger(n)||n<1||n>graph.parts.length)return;
  active=n;
  if(done)return 'read';
  if(graph.targets.includes(n))found.add(n);
  else missed.add(n);
  if(found.size===graph.targets.length){done=true;return 'finish'}
  return found.has(n)?'hit':'miss';
 }
 function reveal(){
  if(done)return;
  shown=done=true;active=0;
  graph.targets.forEach(n=>found.add(n));
  return 'show';
 }
 return {inspect,reveal,read:()=>({found:[...found],missed:[...missed],active,done,shown,perfect:done&&!missed.size&&!shown})};
}
function axis(g){
 const low=Math.min(0,...g.values),high=Math.max(0,...g.values);
 const max=high||(!low?1:0);
 const y=n=>+(155-130*(n-low)/(max-low)).toFixed(4);
 return {zero:y(0),points:g.values.map((n,i)=>({x:30+(i+.5)*264/g.parts.length,y:y(n)}))};
}
const api={parse,types,round,axis,numeric};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else window.CatLensModel=api;
})();

;
/* 小绘的猫爪图解. The plot and its keyboard controls share the same part IDs. */
(()=>{
'use strict';
const {parse,round,axis,types,numeric}=window.CatLensModel;
const {READ,STAR,AGAIN,PIN,journal}=window.CatZoomModel;
const boards=new Map(),bonus=new Map(),mainKey='quant-cat.lens.v1',bonusKey='quant-cat.lens.extra.v1';
let book,missed=()=>[],ring=()=>{};
const initBook=(keys,key)=>journal(keys,k=>localStorage.getItem(k),(k,v)=>localStorage.setItem(k,v),key);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const colors=['#f69b73','#63d8c6','#ffce59','#afa8ff','#88c6f4'];
const avatar=n=>'<span class="lnCat lnFace'+n+'" aria-hidden="true"></span>';
const letter=n=>'ABCDE'[n-1];
const extraId=q=>q.mentorKey||q.key;
for(const [id,row] of Object.entries(window.CatLensExtra||{})){
 const g=parse(row);if(g)bonus.set(id,g);
}
const other=initBook(bonus,bonusKey);
function start(bank,sound,wrong){
 for(const q of bank){
  const g=parse(window.CatLensRows?.[q.key]);if(!g)continue;
  boards.set(q.key,{q,g});
 }
 book=initBook(boards,mainKey);ring=sound;missed=wrong;
}
function label(v){return v&AGAIN?'再练':v&STAR?'★':v&READ?'✓':''}
function refresh(){
 for(const e of document.querySelectorAll('[data-l-count]'))e.textContent=book.count(READ)+' / '+boards.size;
 for(const b of document.querySelectorAll('[data-l-open] small'))b.textContent=label(book.at(b.parentElement.dataset.lOpen));
}
window.addEventListener('storage',e=>{
 if(e.key!==null&&![mainKey,bonusKey,'quant-cat.routes.v1'].includes(e.key))return;
 book?.load();other.load();refresh();
 document.querySelector('.lnDesk[open]')?.dispatchEvent(new Event('ln-sync'));
});
function door(){
 if(!boards.size)return '';
 return '<button data-l-album>'+avatar(1)+'<b>猫爪图鉴</b><span data-l-count>'+book.count(READ)+' / '+boards.size+'</span></button>';
}
function attach(host,q,comic=false){
 if(!host||!boards.has(q.key))return;
 const b=document.createElement('button');b.dataset.lOpen=q.key;
 b.innerHTML=avatar(0)+'猫爪图解'+(comic?'':'<small>'+label(book.at(q.key))+'</small>');
 b.onclick=()=>open(q.key,b);
 const chalk=host.querySelector('[data-chalk-key]');
 if(chalk){
  const row=document.createElement('div');row.className='lnDuo';
  chalk.before(row);row.append(chalk,b);
 }else host.append(b);
}
function extra(host,read){
 if(!host||!bonus.size)return;
 const b=document.createElement('button');b.className='inkLaunch';b.dataset.lExtra='';
 b.innerHTML=avatar(0)+'猫爪图解';
 b.onclick=()=>{const q=read();if(bonus.has(extraId(q)))open(extraId(q),b,q)};
 host.append(b);
}
function disk(x,y,n){
 return '<g class="lnDot" transform="translate('+x+' '+y+')"><circle r="12" fill="'+colors[n-1]+'"/><text y="5">'+letter(n)+'</text></g>';
}
function circle(g){
 const {units,total}=g;
 const xy=(a,r)=>[154+Math.sin(a)*r,105-Math.cos(a)*r];
 let t=0;
 const paths=units.map((v,i)=>{
  const a=t/total*Math.PI*2,b=(t+=v)/total*Math.PI*2,n=i+1;
  const big=b-a>Math.PI?1:0;
  const shape='M'+xy(a,94)+' A94 94 0 '+big+' 1 '+xy(b,94)+' L'+xy(b,52)+' A52 52 0 '+big+' 0 '+xy(a,52)+'Z';
  return '<g data-l-plot="'+n+'"><path class="lnSlice" d="'+shape+'" fill="'+colors[i]+'" stroke-width="'+Math.min(1.8,v/total*100)+'"/>'+
    (b-a>.37?disk(...xy((a+b)/2,73),n):'')+'</g>';
 });
 return paths.join('')+'<text class="lnSumName" x="154" y="94">已选合计</text><text data-l-sum x="154" y="122"></text>';
}
function scale(g){
 const {zero,points}=axis(g),line=g.type==='line';
 const guides=[25,57.5,90,122.5,155].map(y=>'<path d="M30 '+y+'h264" stroke="#c6dbd5" stroke-dasharray="3 4"/>').join('');
 const axisLine='<path stroke="#435975" d="M30 15V165M25 '+zero+'H298"/><text x="13" y="'+(zero+5)+'">0</text>';
 const curve=line?'<polyline stroke="#355476" stroke-width="3" stroke-linejoin="round" fill="none" points="'+points.map(p=>p.x+','+p.y).join(' ')+'"/>':'';
 const w=264/points.length;
 return guides+axisLine+curve+points.map(({x,y},i)=>{
  const raised=g.values[i]>=0,n=i+1,fill=colors[i],v=g.parts[i][1];
  const plot=line?'<circle class="lnDatum" cx="'+x+'" cy="'+y+'" r="7" fill="'+fill+'"/>':
   (y===zero?'<path class="lnDatum" d="M'+(x-w*.28)+' '+y+'h'+w*.56+'"/>':
    '<rect class="lnDatum" x="'+(x-w*.28)+'" y="'+Math.min(zero,y)+'" width="'+w*.56+'" height="'+Math.abs(y-zero)+'" fill="'+fill+'"/>');
  return '<g data-l-plot="'+n+'"><rect x="'+(x-w*.5)+'" y="0" width="'+w+'" height="211" fill="transparent"/>'+plot+
    (v.length<=Math.floor((w-5)/9)?'<text class="lnNumber" x="'+x+'" y="'+(y+(raised?-12:19))+'">'+esc(v)+'</text>':'')+disk(x,193,n)+'</g>';
 }).join('');
}
function node(g,i){
 const [name,value]=g.parts[i],n=i+1;
 return '<button data-l-part="'+n+'" style="--shade:'+colors[i]+'" aria-pressed="false" aria-describedby="lnFeedback">'+
  '<i>'+letter(n)+'</i><span><b>'+esc(name)+'</b><em>'+esc(value)+'</em></span><strong aria-hidden="true"></strong></button>';
}
function plot(g){
 const items=g.parts.map((_,i)=>g.type==='path'?'<div class="lnRouteStep">'+node(g,i)+'</div>':node(g,i)).join('');
 if(numeric(g.type)){
  return '<div class="lnChart"><svg viewBox="0 0 308 212" aria-hidden="true">'+(g.type==='share'?circle(g):scale(g))+'</svg>'+
   '<div class="lnLegend">'+items+'</div></div>';
 }
 return '<div class="lnNodes ln-'+g.type+' lnN'+g.parts.length+'" style="--n:'+g.parts.length+'">'+items+'</div>';
}
// Tiny, data-specific thumbnails in the field guide.
function glyph(g){
 const n=g.parts.length;
 const at=(i,y)=>[12+i*(72/(n-1)),y];
 let body='';
 if(g.type==='share')return '<span class="lnRing" style="background:conic-gradient('+g.units.map((v,i)=>colors[i]+' 0 '+(g.units.slice(0,i+1).reduce((a,b)=>a+b,0)/g.total*100)+'%').join(',')+')"></span>';
 if(g.type==='bars'){
  const {points,zero}=axis(g);
  body=points.map((p,i)=>'<path stroke="'+colors[i]+'" stroke-width="10" d="M'+at(i,zero/4)+'V'+p.y/4+'"/><circle fill="'+colors[i]+'" cx="'+at(i)[0]+'" cy="'+p.y/4+'" r="2"/>').join('');
 }else{
  const pts=g.parts.map((_,i)=>g.type==='loop'?[48+Math.sin(2*Math.PI*i/n)*29,24-Math.cos(2*Math.PI*i/n)*15]:at(i,g.type==='line'?axis(g).points[i].y/4+2:g.type==='fork'?35:g.type==='rack'?24:i%2?11:34));
  if(g.type==='fork')body=pts.map(p=>'<path stroke="#f4e6bc" d="M48 7L'+p+'"/>').join('');
  else if(g.type!=='rack')body='<polyline points="'+pts.join(' ')+(g.type==='loop'?' '+pts[0]:'')+'" stroke="#f4e6bc" fill="none" stroke-width="2"/>';
  body+=pts.map(([x,y],i)=>g.type==='rack'?'<rect fill="'+colors[i]+'" x="'+(x-7)+'" y="10" width="14" height="28" rx="3"/>':'<circle fill="'+colors[i]+'" cx="'+x+'" cy="'+y+'" r="5.5"/>').join('');
 }
 return '<svg aria-hidden="true" viewBox="0 0 96 48">'+body+'</svg>';
}
const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[−–—]/g,'-').replace(/\s+/g,'');
const opts=obj=>Object.entries(obj).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
function open(origin,opener,training){
 if(document.querySelector('.lnDesk[open]'))return;
 const journal=training?other:book;
 if(!journal||origin&&!(training?bonus:boards).has(origin))return;
 journal.load();
 const d=window.CatStudy.pop('小绘的猫爪图解','lnDesk',
  '<div class="lnWrap"><div class="lnBar">'+(training?'<b>实操图解</b>':'<button data-l-menu>图鉴</button>')+
  '<span data-l-score></span><button data-l-pin hidden></button></div>'+
  '<div role="status" class="lnSave"></div><div class="lnShelf" hidden>'+
  '<div class="lnFilters"><input data-l-find type="search" aria-label="找图解" placeholder="题号、关键词、公式">'+
  '<select data-l-ch aria-label="选择章节">'+opts(['七岛','入职大厅','海盗码头','星盘学院','概率鱼市','潮汐灯塔','期权交易所','算法机房'])+'</select>'+
  '<select data-l-type aria-label="图形类别">'+opts({all:'各种图',...types})+'</select>'+
  '<select data-l-mode aria-label="练习状态">'+opts({all:'全部进度',pin:'收藏',again:'再练',new:'未读',read:'已读',star:'已摘星',wrong:'主线错题'})+'</select></div><div class="lnList"></div></div>'+
  '<div class="lnLesson"></div></div>');
 const one=s=>d.querySelector(s),lesson=one('.lnLesson'),shelf=one('.lnShelf'),menu=one('[data-l-menu]'),pin=one('[data-l-pin]');
 const all=[...boards.values()];
 let page=0,id,g,q,game;
 const size=8;
 function focus(node,top=false){
  if(!node)return;
  if(top)d.scrollTop=0;
  if(!node.matches('button'))node.tabIndex=-1;
  node.focus({preventScroll:true});
  if(top)return;
  const a=node.getBoundingClientRect(),min=one('.studyHeading').getBoundingClientRect().bottom+9,max=d.getBoundingClientRect().bottom-13;
  if(a.top<min||a.bottom>max)d.scrollTop+=Math.min(a.top-min,a.bottom-max);
 }
 function status(){
  one('.lnSave').textContent=journal.unsaved()?'暂存在本页，下次操作时重试保存。':'';
  one('[data-l-score]').textContent=training?'★ '+journal.count(STAR)+' / '+bonus.size:'已读 '+journal.count(READ)+' / '+boards.size+'　★ '+journal.count(STAR);
  pin.hidden=!shelf.hidden||!id||!!training;
  if(!pin.hidden){
   const on=!!(journal.at(id)&PIN);pin.textContent=on?'已收藏':'收藏';pin.setAttribute('aria-pressed',String(on));
  }
  refresh();
 }
 function pool(){
  const ch=+one('[data-l-ch]').value,mode=one('[data-l-mode]').value,type=one('[data-l-type]').value;
  const term=clean(one('[data-l-find]').value),wrong=new Set(missed());
  return all.filter(entry=>{
   const {q,g}=entry;
   if(window.CatDifficulty?.allows(q.key)===false||ch&&ch!==q.ch||type!=='all'&&type!==g.type)return false;
   const v=journal.at(q.key);
   if(term){
    entry.search??=clean([q.key,q.title,q.topic,q.q,q.explain,g.title,g.ask,g.summary,...g.parts.flat()].join('|'));
    if(!entry.search.includes(term))return false;
   }
   return mode==='all'||mode==='new'&&!(v&READ)||mode==='pin'&&v&PIN||mode==='again'&&v&AGAIN||mode==='read'&&v&READ||
     mode==='star'&&v&STAR||mode==='wrong'&&wrong.has(q.key);
  });
 }
 function list(){
  const arr=pool(),last=Math.max(0,Math.ceil(arr.length/size)-1);
  page=Math.min(last,Math.max(0,page));
  const host=one('.lnList'),old=document.activeElement,had=host.contains(old),uid=old?.dataset.lRow;
  const cards=arr.slice(page*size,page*size+size).map(({q,g})=>{
   const v=journal.at(q.key);
   return '<button data-l-row="'+q.key+'"><span class="lnMini">'+glyph(g)+'</span><span><small>'+q.key+'　'+types[g.type]+'　'+(v&PIN?'◆ ':'')+(v&7?label(v):'')+'</small>'+esc(q.title)+'</span></button>';
  }).join('');
  host.innerHTML='<div class="lnTotal"><b>找到 '+arr.length+' 张图</b>'+(arr.length?'<button data-l-random>随机一张</button>':'<button data-l-reset>清除筛选</button>')+'</div>'+
   (arr.length?'<div class="lnIndex">'+cards+'</div>':'<div class="lnNone">'+avatar(2)+'没有匹配的图解</div>')+
   (last?'<div class="lnPages"><button data-l-page="-1" '+(!page?'disabled':'')+'>上一页</button><span>'+(page+1)+' / '+(last+1)+'</span><button data-l-page="1" '+(page===last?'disabled':'')+'>下一页</button></div>':'');
  if(had){
   const target=uid&&one('[data-l-row="'+uid+'"]');
   if(target)focus(target);else focus(one('.lnTotal'),true);
  }
 }
 function browse(on){
  shelf.hidden=!on;lesson.hidden=on;
  if(menu){menu.textContent=on?(id?'回到本图':'回到成就'):'图鉴';menu.setAttribute('aria-expanded',String(on))}
  if(on)list();
  status();focus(one(on?'.lnTotal':'.lnTopic'),true);
 }
 function next(){
  if(training)return;
  const group=pool();
  return (group.find(b=>b.q.index>q.index)||group.find(b=>b.q.key!==id))?.q.key;
 }
 function play(k){
  id=k;
  if(training){g=bonus.get(k);q=training}
  else{
   ({q,g}=boards.get(k));
   document.dispatchEvent(new CustomEvent('quant-card-open',{detail:k}));
  }
  game=round(g);
  const known=journal.at(k)&READ;
  lesson.innerHTML='<div class="lnTopic"><strong>'+(training?'':k+' · ')+esc(q.title)+'</strong><button data-l-draw>画草稿</button></div>'+
   '<details class="lnPrompt"><summary>对照原题</summary><p>'+esc(q.q)+'</p></details>'+
   '<section class="lnPaper"><div class="lnBrief">'+avatar(0)+'<div><small>'+esc(g.title)+'</small><b>'+esc(g.ask)+'</b></div></div>'+
   '<div class="lnProgress"><strong data-l-meter></strong></div>'+
   '<div class="lnPlot">'+plot(g)+'</div>'+
   '<div class="lnReply" id="lnFeedback" role="status" aria-atomic="true" hidden></div>'+
   '<div class="lnActions"><button data-l-undo hidden>重新找</button><button data-l-show>'+(known?'再看讲解':'直接看讲解')+'</button></div>'+
   '<div class="lnEnd" hidden></div></section>';
  paint();browse(false);
 }
 function say(message){
  return window.CatPlainView?.phrase(message,id)||esc(message);
 }
 function paint(){
  const s=game.read();
  const isGoal=n=>s.found.includes(n);
  const flag=n=>isGoal(n)?'hit':s.missed.includes(n)?'miss':'';
  for(const el of lesson.querySelectorAll('[data-l-part],[data-l-plot]')){
   const n=+(el.dataset.lPart||el.dataset.lPlot);
   el.dataset.mark=flag(n);
   el.classList.toggle('lnActive',n===s.active);
   if(el.matches('button')){
    el.setAttribute('aria-pressed',String(isGoal(n)));
    el.querySelector('strong').textContent=isGoal(n)?'✓':s.missed.includes(n)?'×':'';
   }
  }
  one('[data-l-meter]').textContent='已选 '+s.found.length+' / '+g.targets.length;
  if(g.type==='share'){
   const val=g.sum(s.found),sum=one('[data-l-sum]');
   sum.textContent=val;sum.style.setProperty('--ln-size',Math.min(22,128/val.length)+'px');
  }
  one('.lnActions').hidden=s.done;
  one('[data-l-undo]').hidden=!s.active;
  const reply=one('.lnReply');
  reply.hidden=!s.active;
  if(s.active){
   const hit=isGoal(s.active),[name,,why]=g.parts[s.active-1];
   reply.classList.toggle('lnOops',!hit);
   reply.innerHTML=avatar(hit?1:2)+'<div><b>'+letter(s.active)+' · '+esc(name)+(hit?' ✓':' · 这项不选')+'</b><p>'+say(why)+'</p></div>';
  }
 }
 function finish(){
  const s=game.read();
  const end=one('.lnEnd');
  const rows=g.parts.map(([name,value,note],i)=>
   '<li><b>'+letter(i+1)+'　'+esc(name)+' · '+esc(value)+'　'+(g.targets.includes(i+1)?'✓ 圈出':'不圈')+'</b><p>'+say(note)+'</p></li>').join('');
  const proof=q.explain||window.CatMentor?.[id]?.[2];
  end.innerHTML='<section class="lnNote">'+avatar(s.shown?1:3)+'<div><b>'+(s.shown?'小绘的图解':s.perfect?'★ 全对！':'找齐了！')+'</b><p>'+say(g.summary)+'</p></div></section>'+
   '<details><summary>逐项解释</summary><ol>'+rows+'</ol></details>'+
   (proof?'<details data-cp-proof="'+esc(id)+'"><summary>'+(q.explain?'完整推导':'小猫举爪讲解')+'</summary><p>'+esc(proof)+'</p></details>':'')+
   '<div class="lnActions"><button data-l-again>再来一次</button><button data-l-back>'+(origin?'返回':'回图鉴')+'</button>'+
   (next()?'<button data-l-next>下一张 →</button>':'')+'</div>';
  end.hidden=false;
 }
 function act(n){
  const known=journal.at(id)&READ;
  const event=n?game.inspect(n):game.reveal();
  if(!event)return;
  if(event==='miss')journal.revisit(id);
  if(event==='finish'||event==='show'){
   if(event==='finish'||!known)journal.finish(id,game.read().perfect);
   if(game.read().perfect)ring([523,659,784,1047]);
   finish();
  }else if(event==='hit')ring([587,784]);
  paint();status();
  const reply=one('.lnReply');
  if(event==='finish'||event==='show'){
   focus(one('.lnNote'));
   const h=one('.studyHeading').getBoundingClientRect().bottom+8;
   const y=reply.getBoundingClientRect().top,bottom=one('.lnNote').getBoundingClientRect().bottom;
   if(!reply.hidden&&y<h&&bottom-y<d.getBoundingClientRect().bottom-h-12)d.scrollTop+=y-h;
  }else{
   const b=one('[data-l-part="'+n+'"]');b.focus({preventScroll:true});
   const extra=reply.getBoundingClientRect().bottom-d.getBoundingClientRect().bottom+14;
   const gap=b.getBoundingClientRect().top-one('.studyHeading').getBoundingClientRect().bottom-8;
   if(extra>0||gap<0)d.scrollTop+=Math.min(extra,gap);
  }
 }
 const filter=()=>{page=0;list()};
 one('[data-l-find]').oninput=filter;
 for(const field of d.querySelectorAll('.lnFilters select'))field.onchange=filter;
 d.addEventListener('ln-sync',()=>{status();if(!shelf.hidden)list()});
 d.addEventListener('click',e=>{
  const el=e.target.closest('button,[data-l-plot]');
  if(!el||el.disabled)return;
  const a=el.dataset;
  if(a.lPart||a.lPlot)act(+(a.lPart||a.lPlot));
  else if('lShow'in a)act(0);
  else if('lUndo'in a||'lAgain'in a)play(id);
  else if('lMenu'in a){if(!id)d.close();else browse(shelf.hidden)}
  else if('lBack'in a){if(origin)d.close();else browse(true)}
  else if('lDraw'in a)window.CatStudy.draw(q,g.title+' · '+g.ask,'小绘的草稿纸');
  else if('lPin'in a){journal.pin(id,!(journal.at(id)&PIN));status()}
  else if('lRandom'in a){const arr=pool();if(arr.length)play(arr[Math.floor(Math.random()*arr.length)].q.key)}
  else if('lPage'in a){page+=+a.lPage;list();focus(one('.lnTotal'),true)}
  else if(a.lRow)play(a.lRow);
  else if('lNext'in a){const k=next();if(k)play(k);else browse(true)}
  else if('lReset'in a){for(const s of shelf.querySelectorAll('select'))s.selectedIndex=0;one('[data-l-find]').value='';filter();focus(one('.lnTotal'),true)}
 });
 if(opener)d.addEventListener('close',()=>{if(opener.isConnected)opener.focus({preventScroll:true})},{once:true});
 if(origin)play(origin);else browse(true);
}
window.CatLens={start,open,extra,door,attach};
})();

;
