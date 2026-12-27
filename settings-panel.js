/* Global settings dialog (gear icon): theme, language, text size. Shared by the landing page and the app. */
function settingsPanel(){const s=S.set;
return`<div class="row sp"><h3 style="margin:0" class="row">${ico('settings',20)} Settings</h3><button class="btn sm ic-only" data-a="mno" aria-label="Close">${ico('x',16)}</button></div>
<section class="spn"><h4>Appearance</h4><div class="themes" role="group" aria-label="Theme">${[['dark','Dark','moon'],['light','Light','sun']].map(([v,l,i])=>`<button class="tcard t-${v}" data-a="theme" data-v="${v}" data-keep="1" aria-pressed="${s.theme===v}"><span class="tprev" aria-hidden="true"><i></i><i></i><i></i></span><span class="row" style="gap:.4rem">${ico(i,16)} ${l}</span></button>`).join('')}</div></section>
<section class="spn"><h4>Language</h4>${seg('lang',[['en','English'],['hi','हिन्दी']],s.lang)}</section>
<section class="spn"><h4>Text size</h4>${seg('text',[['s','Small'],['m','Medium'],['l','Large'],['xl','X-Large']],s.text)}</section>
${s.mode?`<a class="btn" href="#/app/settings" data-a="mno">${ico('lock',16)} Privacy & data settings</a>`:''}`}
function openSettings(){modal(settingsPanel(),'Settings')}
