//# allFunctionsCalledOnLoad
import{A as e,F as t,G as n,L as r,M as i,N as a,P as o,R as s,W as c,X as l,Y as u,ct as d,d as f,dt as p,et as m,f as h,h as g,it as _,j as v,lt as y,n as b,o as x,p as S,q as C,r as w,v as T,z as E}from"#entry";var D=`// 앱 초기화 전에도 실행해 첫 화면의 폰트 교체를 짧은 로고 화면으로 연결한다.
(() => {
    const root = document.documentElement;
    try {
        const isPreview = new URLSearchParams(location.search).has('intro');
        const connection = navigator.connection;
        if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(prefers-reduced-data: reduce)').matches) return;
        if (
            !isPreview && (
                location.hash ||
                root.hasAttribute('data-system-fonts') ||
                connection?.saveData ||
                performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
            )
        ) return;

        // 테스트 재생은 실제 하루 첫 방문 기록을 읽거나 변경하지 않는다.
        if (!isPreview) {
            // UTC가 아닌 방문자 기기의 날짜로 하루를 구분한다.
            const now = new Date();
            const today = \`\${now.getFullYear()}-\${String(now.getMonth() + 1).padStart(2, '0')}-\${String(now.getDate()).padStart(2, '0')}\`;
            const storageKey = 'portfolio:home-intro-date';
            if (localStorage.getItem(storageKey) === today) return;
            localStorage.setItem(storageKey, today);
        }

        const controller = new AbortController();
        let closed = false;
        const finish = (immediate = false) => {
            if (closed) return;
            closed = true;
            clearTimeout(deadline);
            controller.abort();
            if (immediate || !root.hasAttribute('data-home-intro')) {
                delete root.dataset.homeIntro;
                return;
            }
            root.dataset.homeIntro = 'leaving';
            setTimeout(() => delete root.dataset.homeIntro, 160);
        };
        // 폰트나 앱 초기화가 실패해도 본문을 계속 가리지 않는다.
        const deadline = setTimeout(() => finish(), 1000);
        root.dataset.homeIntro = 'loading';

        for (const event of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll', 'hashchange', 'pagehide', 'popstate']) {
            window.addEventListener(event, () => finish(true), { passive: true, capture: true, signal: controller.signal });
        }

        // ?intro에서는 폰트 캐시와 관계없이 짧은 모션을 끝까지 확인한다.
        if (isPreview) return;

        const waitForFonts = () => requestAnimationFrame(() => {
            if (closed) return;
            if (document.fonts) document.fonts.ready.then(() => finish(), () => finish());
            else finish();
        });
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', waitForFonts, { once: true, signal: controller.signal });
        } else {
            waitForFonts();
        }
    } catch {
        // 저장소가 차단된 환경에서도 메인 콘텐츠는 바로 표시한다.
        delete root.dataset.homeIntro;
    }
})();
`,O={class:`app-intro`,"aria-hidden":`true`},k={class:`app-intro__logo`},A=[`src`],j=E({__name:`AppIntro`,setup(e){let{resolveAppPath:n}=w();return h({script:[{key:`home-intro`,innerHTML:D,tagPriority:`critical`}]}),c(()=>{document.documentElement.removeAttribute(`data-home-intro`)}),(e,r)=>(C(),t(`div`,O,[i(`span`,k,[i(`img`,{draggable:`false`,src:d(n)(`/assets/icons/logo-eun.svg`),width:`240`,height:`98`,alt:``},null,8,A),r[0]||=i(`span`,{class:`app-intro__dot`},null,-1)])]))}}),M=(e,t)=>{let n=e.__vccOpts||e;for(let[e,r]of t)n[e]=r;return n},N=Object.assign(M(j,[[`__scopeId`,`data-v-0a5e445c`]]),{__name:`AppIntro`}),P=[`src`],F=[`aria-label`],I={class:`app-header__utilities`},L={class:`app-header__language`,role:`group`,"aria-label":`Language`},R=[`aria-pressed`,`disabled`],z=[`aria-pressed`,`disabled`],B=Object.assign(E({__name:`AppHeader`,setup(a){let o=_(null),l;n(()=>{let e=o.value;if(!e)return;let t=()=>document.documentElement.style.setProperty(`--layout-header-height`,`${e.offsetHeight}px`);t(),`ResizeObserver`in window&&(l=new ResizeObserver(t),l.observe(e))}),c(()=>l?.disconnect());let h=T(),g=v(()=>h.path.replace(/\/+$/,``)||`/`),{resolveAppPath:y}=w(),{locale:x,setLocale:S,t:E}=f(),D=_(!1),O=[{label:`Work`,href:`/projects`},{label:`Personal`,href:`/personal`},{label:`About`,href:`/about`},{label:`Journey`,href:`/journey`}];async function k(e){if(!(D.value||x.value===e)){D.value=!0;try{await S(e)}finally{D.value=!1}}}return(n,a)=>(C(),t(`header`,{ref_key:`headerRoot`,ref:o,class:`app-header`},[s(b,{class:`app-header__brand`,href:`/`,"aria-label":d(E)(`a11y.portfolioHome`)},{default:m(()=>[i(`img`,{draggable:`false`,src:d(y)(`/assets/icons/logo-eun.svg`),width:`120`,height:`49`,alt:``},null,8,P)]),_:1},8,[`aria-label`]),i(`nav`,{class:`app-header__links`,"aria-label":d(E)(`a11y.primaryNavigation`)},[(C(),t(e,null,u(O,e=>s(b,{key:e.href,class:`base-text-link`,href:e.href,"aria-current":d(g)===e.href?`page`:d(g).startsWith(`${e.href}/`)?`location`:void 0},{default:m(()=>[r(p(e.label),1)]),_:2},1032,[`href`,`aria-current`])),64))],8,F),i(`div`,I,[s(b,{class:`app-header__contact base-text-link`,href:`#contact`},{default:m(()=>[...a[2]||=[r(`Contact `,-1),i(`span`,{"aria-hidden":`true`},`↗`,-1)]]),_:1}),i(`div`,L,[i(`button`,{type:`button`,lang:`ko`,"aria-label":`KO, 한국어`,"aria-pressed":d(x)===`ko`,disabled:d(D),onClick:a[0]||=e=>k(`ko`)},` KO `,8,R),a[3]||=i(`span`,{"aria-hidden":`true`},`/`,-1),i(`button`,{type:`button`,lang:`en`,"aria-label":`EN, English`,"aria-pressed":d(x)===`en`,disabled:d(D),onClick:a[1]||=e=>k(`en`)},` EN `,8,z)])])],512))}}),{__name:`AppHeader`}),V={id:`contact`,class:`portfolio-footer`,"aria-labelledby":`footer-contact-title`},H={class:`portfolio-footer__description`,"data-reveal":``},U=[`href`],W={class:`portfolio-footer__links`,"data-reveal":``},G={class:`portfolio-footer__bottom`},K=[`src`],q=[`aria-label`],J={class:`base-text-link`,href:`#main-content`},Y=Object.assign(E({__name:`AppFooter`,setup(e){let{resolveAppPath:n}=w(),{t:a,locale:o,content:c}=f(),l=v(()=>c.value.profile.contacts);return(e,c)=>(C(),t(`footer`,V,[c[3]||=i(`h2`,{id:`footer-contact-title`,class:`portfolio-footer__title`,"data-reveal":``},` Let’s talk `,-1),i(`p`,H,p(d(o)===`ko`?`채용이나 프로젝트 제안은 이메일로 보내주세요.`:`For roles or project enquiries, please get in touch by email.`),1),i(`a`,{class:`portfolio-footer__email base-text-link`,href:`mailto:${d(l).email}`},p(d(l).email),9,U),i(`div`,W,[s(b,{class:`base-text-link`,href:d(l).github,external:``},{default:m(()=>[...c[0]||=[r(`GitHub `,-1),i(`span`,{"aria-hidden":`true`},`↗`,-1)]]),_:1},8,[`href`]),s(b,{class:`base-text-link`,href:d(l).resume,external:``},{default:m(()=>[r(p(d(o)===`ko`?`이력서`:`Résumé`)+` `,1),c[1]||=i(`span`,{"aria-hidden":`true`},`↗`,-1)]),_:1},8,[`href`])]),i(`div`,G,[s(b,{class:`portfolio-footer__brand`,href:`/`,"aria-label":d(a)(`a11y.portfolioHome`)},{default:m(()=>[i(`img`,{draggable:`false`,src:d(n)(`/assets/icons/logo-eun.svg`),width:`120`,height:`49`,alt:``},null,8,K)]),_:1},8,[`aria-label`]),i(`p`,null,p(d(a)(`footer.copyright`)),1),i(`nav`,{"aria-label":d(a)(`footer.navLabel`)},[g(S,{class:`base-text-link`,to:`/projects`},{default:m(()=>[r(p(d(a)(`footer.careerLink`)),1)]),_:1}),g(S,{class:`base-text-link`,to:`/personal`},{default:m(()=>[r(p(d(a)(`footer.personalLink`)),1)]),_:1})],8,q),i(`a`,J,[r(p(d(o)===`ko`?`맨 위로`:`Back to top`)+` `,1),c[2]||=i(`span`,{"aria-hidden":`true`},`↑`,-1)])])]))}}),{__name:`AppFooter`}),X=Object.assign(E({__name:`AppLayout`,props:{home:{type:Boolean}},setup(e){let{t:n}=f(),r=_(null),c=_(null);x(c);function u(e){let t=e.target;t instanceof Element&&(t.matches(`img`)||t.closest(`a`)?.querySelector(`img`))&&e.preventDefault()}function m(e){e.preventDefault(),r.value?.focus({preventScroll:!1})}return(f,h)=>(C(),t(`div`,{ref_key:`layoutRoot`,ref:c,class:y([`app-layout`,{"app-layout--home":e.home}]),onDragstartCapture:u},[e.home?(C(),a(N,{key:0})):o(``,!0),i(`a`,{class:`skip-link`,href:`#main-content`,onClick:m},p(d(n)(`a11y.skipToContent`)),1),s(B),i(`main`,{id:`main-content`,ref_key:`pageRoot`,ref:r,class:y([`portfolio-page`,{"portfolio-page--home":e.home}]),tabindex:`-1`},[l(f.$slots,`default`)],2),s(Y)],34))}}),{__name:`AppLayout`});export{M as n,X as t};