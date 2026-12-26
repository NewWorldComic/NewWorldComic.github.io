/* NewWorldComicRaw SEO System — isolated metadata/canonical/structured-data layer. */
(async()=>{
  if(location.pathname.startsWith('/admin')) return;
  if(document.documentElement.dataset.mangaAtlasSeo==='ready') return;
  document.documentElement.dataset.mangaAtlasSeo='ready';

  const esc=v=>String(v??'').replace(/[&<>\"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[m]));
  const base='https://newworldcomicraw.github.io';
  const upsert=(selector,attrs)=>{
    let el=document.head.querySelector(selector);
    if(!el){el=document.createElement('meta');document.head.appendChild(el)}
    Object.keys(attrs).forEach(k=>el.setAttribute(k,attrs[k]));
    return el;
  };
  const canonical=url=>{
    let el=document.head.querySelector('link[rel="canonical"]');
    if(!el){el=document.createElement('link');el.rel='canonical';document.head.appendChild(el)}
    el.href=url; return el;
  };
  const jsonLd=(data,id)=>{
    const old=id?document.getElementById(id):document.head.querySelector('script[data-manga-atlas-seo-jsonld]');
    const s=old||document.createElement('script');
    if(id)s.id=id;
    s.type='application/ld+json';
    s.dataset.mangaAtlasSeoJsonld='1';
    s.textContent=JSON.stringify(data);
    if(!old)document.head.appendChild(s);
  };

  try{
    const path=location.pathname;
    const params=new URLSearchParams(location.search);
    const slug=params.get('slug');

    if(path==='/chapter.html'||path==='/chapter'){
      if(!slug) return;
      const [content,manual]=await Promise.all([
        fetch('/data/content.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({})),
        fetch('/data/manual-chapters.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}))
      ]);
      const rows=[...(manual.chapters||[]),...(content.chapters||[])];
      const c=rows.find(x=>String(x.slug||'').toLowerCase()===String(slug).toLowerCase());
      if(!c) return;
      const title=String(c.title||c.name||'Manga Chapter Raw').trim();
      const series=String(c.mangaTitle||c.manga||c.series||c.mangaId||'Manga').trim();
      const number=c.number!=null?String(c.number):'';
      const special={
        "Kagurabacjp-raw-144":{"title":"カグラバチ raw ( Kagurabachi raw ) 第144話 | JAP | NewWorldComicRaw","headline":"カグラバチ raw ( Kagurabachi raw ) 第144話 | JAP","desc":"カグラバチ（Kagurabachi）raw 第144話の日本語版。NewWorldComicRawで第144話の作品情報を確認できます。"},
        "blue-lock-raw-373":{"title":"ブルーロック raw ( Blue Lock raw ) 第373話 | JAP | NewWorldComicRaw","headline":"ブルーロック raw ( Blue Lock raw ) 第373話 | JAP","desc":"ブルーロック（Blue Lock）raw 第373話の日本語版。NewWorldComicRawで第373話の作品情報を確認できます。"},
        "four-knights-of-the-apocalypse-raw-266":{"title":"黙示録の四騎士 raw ( Four Knights of the Apocalypse raw ) 第266話 | JAP | NewWorldComicRaw","headline":"黙示録の四騎士 raw ( Four Knights of the Apocalypse raw ) 第266話 | JAP","desc":"黙示録の四騎士（Four Knights of the Apocalypse）raw 第266話の日本語版。掲載画像と作品情報をNewWorldComicRawで確認できます。"},
        "kingdom-raw-899":{"title":"キングダム raw - Kingdom Raw 第899話 | JAP | NewWorldComicRaw","headline":"キングダム raw - Kingdom Raw 第899話 | JAP","desc":"キングダム（Kingdom）raw 第899話の日本語版。NewWorldComicRawで第899話の掲載画像と作品情報を確認できます。"},
        "one-piece-raw-1203":{"title":"ワンピース raw 第1203話 (ONE PIECE) | NewWorldComicRaw","headline":"ワンピース raw 第1203話 (ONE PIECE)","desc":"ワンピース（ONE PIECE）raw 第1203話の日本語版。NewWorldComicRawで掲載画像と作品情報を確認できます。","date":"2026-12-24","image":"https://raw.githubusercontent.com/NewWorldComicRaw/NewWorldComicRaw.github.io/main/chapter-images/one-piece/chapter-one-piece-raw-1203/.upload-1798134651635/0001-_877_2026_6_1_39_.jpg"},
        "red-blue-raw-219":{"title":"レッドブルー raw 第219話 (Red Blue) | NewWorldComicRaw","headline":"レッドブルー raw 第219話 (Red Blue)","desc":"レッドブルー（Red Blue）raw 第219話の日本語版を全18ページ掲載。NewWorldComicRawで第219話をチェック。","date":"2026-12-23","image":"https://raw.githubusercontent.com/NewWorldComicRaw/NewWorldComicRaw.github.io/main/chapter-images/red-blue/chapter-red-blue-raw-219/.upload-1798001175803/0001-12-02-39-33437877584741755.webp"},
        "wind-breaker-raw-240":{"title":"ウィンドブレイカ raw 第240話 (Wind Breaker) | NewWorldComicRaw","headline":"ウィンドブレイカ raw 第240話 (Wind Breaker)","desc":"ウィンドブレイカ（Wind Breaker）raw 第240話の日本語版を全24ページ掲載。NewWorldComicRawで第240話をチェック。","date":"2026-12-23","image":"https://raw.githubusercontent.com/NewWorldComicRaw/NewWorldComicRaw.github.io/main/chapter-images/wind-breaker/chapter-wind-breaker-raw-240/.upload-1798001455605/0001-1.png"},
        'one-piece-raw-1202-eng':{
          title:'ワンピース raw 第1202話 | 英語版 (ENG) | NewWorldComicRaw',
          headline:'ワンピース raw 第1202話 英語版 (ENG)',
          desc:'ワンピース raw 第1202話の英語版（ENG）を掲載。日本からアクセスしやすいNewWorldComicRawで最新話をチェック。',
          date:'2026-12-13',
          image:'https://raw.githubusercontent.com/NewWorldComicRaw/NewWorldComicRaw.github.io/main/chapter-images/one-piece/chapter-one-piece-raw-1202-eng/.upload-1797787829593/0001-1.jpg'
        },
        'ultimate-exorcist-kiyoshi-raw-120':{
          title:'Ultimate Exorist Kiyoshi Raw Chapter 120 | JAP | NewWorldComicRaw',
          headline:'Ultimate Exorist Kiyoshi Raw Chapter 120 | JAP',
          desc:'Read Ultimate Exorist Kiyoshi raw Chapter 120 in Japanese on NewWorldComicRaw.',
          date:'2026-12-13',
          image:'https://raw.githubusercontent.com/NewWorldComicRaw/NewWorldComicRaw.github.io/main/chapter-images/ultimate-exorcist-kiyoshi/chapter-ultimate-exorcist-kiyoshi-raw-120/.upload-1797151051470/0001-_877_2026_6_1_38_.jpg'
        },
        'Kagurabacjp-raw-143':{
          title:'Kagurabachi Raw Chapter 143 | JAP | NewWorldComicRaw',
          headline:'Kagurabachi Raw Chapter 143 | JAP',
          desc:'Read Kagurabachi raw Chapter 143 in Japanese on NewWorldComicRaw.',
          date:'2026-12-13',
          image:'https://raw.githubusercontent.com/NewWorldComicRaw/NewWorldComicRaw.github.io/main/chapter-images/Kagurabacjp/chapter-Kagurabacjp-raw-143/.upload-1797148929665/0001-_877_2026_6_1_34_.jpg'
        },
        'blue-lock-raw-372':{
          title:'Blue Lock Raw Chapter 372 | JAP | NewWorldComicRaw',
          headline:'Blue Lock Raw Chapter 372 | JAP',
          desc:'Read Blue Lock raw Chapter 372 in Japanese on NewWorldComicRaw.',
          date:'2026-12-13',
          image:'https://raw.githubusercontent.com/NewWorldComicRaw/NewWorldComicRaw.github.io/main/chapter-images/blue-lock/chapter-blue-lock-raw-372/.upload-1797954363411/0001-1.png'
        },
        'kingdom-raw-eng-898':{
          title:'Kingdom Raw Chapter 898 | ENG | NewWorldComicRaw',
          headline:'Kingdom Raw Chapter 898 | ENG',
          desc:'Read Kingdom raw Chapter 898 in English on NewWorldComicRaw.',
          date:'2026-12-13',
          image:'https://raw.githubusercontent.com/NewWorldComicRaw/NewWorldComicRaw.github.io/main/chapter-images/kingdom/chapter-kingdom-raw-eng-898/.upload-1798047636216/0001-1.png'
        },
        'kingdom-raw-898':{
          title:'Kingdom Raw Chapter 898 | JAP | NewWorldComicRaw',
          headline:'Kingdom Raw Chapter 898 | JAP',
          desc:'Read Kingdom raw Chapter 898 in Japanese on NewWorldComicRaw.',
          date:'2026-12-13',
          image:'https://raw.githubusercontent.com/NewWorldComicRaw/NewWorldComicRaw.github.io/main/chapter-images/kingdom/chapter-kingdom-raw-898/.upload-1798046939230/0001-1.png'
        },
        'blue-lock-raw-371':{
          title:'Blue Lock Raw Chapter 371 | JAP | NewWorldComicRaw',
          headline:'Blue Lock Raw Chapter 371 | JAP',
          desc:'Read Blue Lock raw Chapter 371 in Japanese on NewWorldComicRaw. View all 19 chapter pages on NewWorldComicRaw.',
          date:'2026-12-07',
          image:'https://raw.githubusercontent.com/NewWorldComicRaw/NewWorldComicRaw.github.io/main/chapter-images/blue-lock/chapter-blue-lock-raw-371/.upload-1796645217318/0001-0.png'
        }
      }[slug];
      const seoTitle=(special?.title||(title+' | NewWorldComicRaw')).slice(0,70);
      const desc=special?.desc||((number?series+' chapter '+number+' raw release. ':'')+'Read '+title+' on NewWorldComicRaw.');
      const aliases={"kingdom-raw-engraw-891":"kingdom-eng-891","one-piece-raw-jap-1196":"one-piece-jap-raw-1196","one-piece-raw-eng-1196":"one-piece-eng-raw-1196","one-piece-raw-jap-1197":"one-piece-jap-raw-1197"};
      const staticSlugs=["kingdom-raw-jap-891","kingdom-eng-891","one-piece-jap-raw-1196","one-piece-eng-raw-1196","days-raw-279-jap","Kagurabacjp-raw-jp-135","Kagurabacjp-raw-eng-135","days-raw-279","days-raw-jap-280","one-piece-jap-raw-1197"];
      const normalized=aliases[slug]||slug;
      const url=staticSlugs.includes(normalized)?base+'/chapter/'+normalized+'/':base+'/chapter.html?slug='+encodeURIComponent(slug);
      const pages=Array.isArray(c.pages)?c.pages:[];
      const first=pages[0];
      const image=(typeof first==='string'?first:first?.url||first?.src||first?.path)||special?.image||'';
      document.title=seoTitle;
      upsert('meta[name="description"]',{name:'description',content:desc.slice(0,155)});
      upsert('meta[property="og:title"]',{'property':'og:title',content:seoTitle});
      upsert('meta[property="og:description"]',{'property':'og:description',content:desc.slice(0,200)});
      upsert('meta[property="og:url"]',{'property':'og:url',content:url});
      if(image) upsert('meta[property="og:image"]',{'property':'og:image',content:image});
      upsert('meta[name="twitter:title"]',{name:'twitter:title',content:seoTitle});
      upsert('meta[name="twitter:description"]',{name:'twitter:description',content:desc.slice(0,200)});
      if(image) upsert('meta[name="twitter:image"]',{name:'twitter:image',content:image});
      canonical(url);
      jsonLd({
        '@context':'https://schema.org',
        '@type':'Article',
        headline:special?.headline||title,
        name:special?.headline||title,
        description:desc.slice(0,200),
        url:url,
        mainEntityOfPage:{'@type':'WebPage','@id':url},
        isPartOf:{'@type':'WebSite',name:'NewWorldComicRaw',url:base+'/'},
        about:{'@type':'Thing',name:series},
        keywords:[series,'manga raw','manga chapter','chapter '+number].filter(Boolean).join(', '),
        image:image||undefined,
        primaryImageOfPage:image?{'@type':'ImageObject',url:image}:undefined,
        datePublished:c.createdAt||c.created_at||special?.date||undefined,
        dateModified:c.updatedAt||c.updated_at||c.createdAt||c.created_at||special?.date||undefined,
        inLanguage:/\bENG\b|english|英語/i.test(title+' '+slug)?'en':(/[ぁ-ゟ゠-ヿ一-龯]/.test(title)||/\bJAP\b|japanese/i.test(title+' '+slug)?'ja':'en')
      },'chapter-schema');
      return;
    }

    if(path==='/'){
      document.title='NewWorldComicRaw — Latest Manga Chapters & Raw Releases';
      upsert('meta[name="description"]',{name:'description',content:'NewWorldComicRaw — discover the latest manga chapters, raw releases and new chapter updates.'});
      canonical(base+'/');
      jsonLd({'@context':'https://schema.org','@type':'WebSite',name:'NewWorldComicRaw',url:base+'/',description:'Latest manga chapters and raw releases on NewWorldComicRaw.'});
      return;
    }

    if(path==='/latest-chapters.html'){
      canonical(base+'/latest-chapters.html');
      jsonLd({'@context':'https://schema.org','@type':'CollectionPage',name:'Latest Manga Chapters & Raw Releases | NewWorldComicRaw',url:base+'/latest-chapters.html',isPartOf:{'@type':'WebSite',name:'NewWorldComicRaw',url:base+'/'}});
    }
  }catch(e){console.warn('NewWorldComicRaw SEO System unavailable',e)}
})();
