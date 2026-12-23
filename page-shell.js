/* Shared page shell for static EdCity prototypes. */
(function(){
  const TEACHER_NAV = [
    {label:'教學工具', items:[
      {href:'chat.html', label:'EdCity.ai', icon:'chat'},
      {href:'index.html', label:'教學工具箱', icon:'grid'},
      {href:'agents.html', label:'EdMarket 應用程式', mobileLabel:'EdMarket', icon:'bot'},
      {href:'agents.html#edhub', label:'EdHub', icon:'share', mobileMore:true},
      {href:'material-library.html', label:'校本教材庫', icon:'library'},
      {href:'trial-invites.html', label:'試用邀請', feature:'toolTrial', icon:'flask'}
    ]},
    {label:'Ideas Lab', ideas:true, items:[
      {href:'materials.html', label:'教材檢視', icon:'book'},
      {href:'insights.html', label:'學習紀錄庫', icon:'chart'}
    ]}
  ];

  const ICONS = {
    chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 01-9 8.36 8.5 8.5 0 01-3.4-.7L3 21l1.84-5.6A8.38 8.38 0 013.5 11.5a8.5 8.5 0 018.5-8.5 8.38 8.38 0 019 8.5z"/></svg>',
    grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    bot:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4M8 16h.01M16 16h.01"/></svg>',
    share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10.5 6-4M9 13.5l6 4"/></svg>',
    library:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M4 8v10a2 2 0 002 2h12a2 2 0 002-2V8M10 12h4"/></svg>',
    flask:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 2v6L4 20a2 2 0 002 2h12a2 2 0 002-2l-5-12V2M9 2h6"/></svg>',
    book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2zM22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>',
    chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18M7 14l4-4 4 4 5-6"/></svg>',
    arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>'
  };

  const PRESETS = {
    teacher:{
      roleClass:'ps-teacher-shell',
      persona:{name:'陳凱怡老師', detail:'中文科', avatar:'陳'},
      nav:TEACHER_NAV,
      subtitle:'教學工具平台',
      viewer:'教師'
    },
    'school-admin':{
      roleClass:'ps-role-shell',
      persona:{name:'何主任', detail:'校務處文書主任', avatar:'何'},
      nav:[{label:'校務管理', items:[{href:'roster.html',label:'校務處控制台',icon:'library'}]}],
      subtitle:'學校管理系統 · SMS',
      viewer:'校務行政層級 · 校務處視圖'
    },
    vendor:{
      roleClass:'ps-role-shell',
      persona:{name:'方小姐', detail:'供應商關係主任', avatar:'方'},
      nav:[{label:'供應商工作台',items:[{href:'vendor-portal.html',label:'供應商入口',icon:'library'}]}],
      subtitle:'供應商平台',
      viewer:'供應商層級'
    },
    student:{
      roleClass:'ps-role-shell',
      persona:{name:'Karen', detail:'學生／家長入口', avatar:'K'},
      nav:[{label:'學習入口',items:[{href:'student.html',label:'我的學習',icon:'grid'}]}],
      subtitle:'學生／家長平台',
      viewer:'學生／家長視圖'
    }
  };

  function currentPage(){
    const page=location.pathname.split('/').pop() || 'index.html';
    return page==='agents.html' && location.hash==='#edhub' ? page+'#edhub' : page;
  }

  function loadScript(src){
    if(document.querySelector('script[src="'+src+'"]')) return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=src;
      script.onload=resolve;
      script.onerror=()=>reject(new Error('Unable to load '+src));
      document.body.appendChild(script);
    });
  }

  function navItem(item, active, mobile){
    const enabled = !item.feature || typeof featureOn !== 'function' || featureOn(item.feature);
    return '<a href="'+item.href+'" class="'+(item.href===active?'active':'')+'"'+
      ' aria-label="'+item.label+'" title="'+item.label+'"'+(item.href===active?' aria-current="page"':'')+
      (item.feature?' data-feature="'+item.feature+'" data-enabled="'+enabled+'"':'')+'>'+
      '<span class="ps-ic" aria-hidden="true">'+ICONS[item.icon]+'</span><span class="ps-link-label">'+(mobile && item.mobileLabel || item.label)+'</span></a>';
  }

  function addTeacherNavigation(sidebar, active, utilities){
    const collapse=document.createElement('button');
    collapse.type='button';
    collapse.className='ps-collapse';
    collapse.setAttribute('aria-label','收合側邊欄');
    collapse.setAttribute('aria-expanded','true');
    collapse.innerHTML=ICONS.arrow;
    sidebar.prepend(collapse);
    collapse.addEventListener('click',()=>{
      const collapsed=sidebar.classList.toggle('is-collapsed');
      collapse.setAttribute('aria-expanded',String(!collapsed));
      collapse.setAttribute('aria-label',collapsed?'展開側邊欄':'收合側邊欄');
    });

    const mobile=document.createElement('div');
    mobile.className='ps-mobile';
    const primaryItems=TEACHER_NAV[0].items.filter(item=>!item.mobileMore).slice(0,4);
    const otherItems=TEACHER_NAV[0].items.filter(item=>!primaryItems.includes(item));
    const ideas=TEACHER_NAV[1];
    mobile.innerHTML=
      '<nav class="ps-mobile-more" aria-label="其他導覽" id="ps-mobile-more" hidden>'+
        otherItems.map(item=>navItem(item,active)).join('')+
        '<div class="ps-mobile-group-label">Ideas Lab</div>'+
        ideas.items.map(item=>navItem(item,active)).join('')+
        (utilities.includes('usageModal')?'<button class="ps-mobile-user" type="button" disabled>用量與代幣</button>':'')+
      '</nav>'+
      '<nav class="ps-mobile-bar" aria-label="流動版導覽">'+
        primaryItems.map(item=>navItem(item,active,true)).join('')+
        '<button class="ps-more-button'+(otherItems.concat(ideas.items).some(item=>item.href===active)?' active':'')+'" type="button" aria-label="更多" aria-controls="ps-mobile-more" aria-expanded="false">'+
          '<span class="ps-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></span><span>更多</span>'+
        '</button>'+
      '</nav>';
    document.body.appendChild(mobile);

    const menu=mobile.querySelector('.ps-mobile-more');
    const more=mobile.querySelector('.ps-more-button');
    function setMore(open){
      menu.hidden=!open;
      more.setAttribute('aria-expanded',String(open));
    }
    more.addEventListener('click',()=>setMore(menu.hidden));
    menu.addEventListener('click',event=>{
      if(event.target.closest('a')) setMore(false);
    });
    document.addEventListener('click',event=>{
      if(!menu.hidden && !mobile.contains(event.target)) setMore(false);
    });
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape' && !menu.hidden){
        setMore(false);
        more.focus();
      }
    });
    window.matchMedia('(max-width:900px)').addEventListener('change',event=>{
      if(!event.matches) setMore(false);
    });
    const mobileUser=mobile.querySelector('.ps-mobile-user');
    if(mobileUser){
      mobileUser.addEventListener('click',()=>{
        setMore(false);
        window.openUsage(more);
      });
    }
    return mobileUser;
  }

  function addSubjectNavigation(sidebar){
    const mobileHeader=document.createElement('header');
    mobileHeader.className='ps-subject-mobile';
    const desktop=document.createElement('div');
    desktop.className='ps-subject-desktop';
    sidebar.querySelector('.ps-logo').after(desktop);
    sidebar.after(mobileHeader);

    function render(container){
      const current=window.SubjectContext.current();
      container.replaceChildren();
      const details=document.createElement('details');
      details.className='ps-subject';
      const summary=document.createElement('summary');
      summary.setAttribute('aria-label','科目：'+(current?current.name:'選擇科目'));
      summary.innerHTML='<span class="ps-subject-label">科目</span><strong class="ps-subject-value"></strong>'+
        (!current?'<span class="ps-subject-compact" aria-hidden="true">科目</span>':'')+
        '<span class="ps-subject-arrow" aria-hidden="true">▾</span>';
      summary.querySelector('.ps-subject-value').textContent=current?current.name:'選擇科目';
      const menu=document.createElement('div');
      menu.className='ps-subject-menu';
      const heading=document.createElement('p');
      heading.className='ps-subject-heading';
      heading.textContent='選擇目前科目';
      menu.append(heading);
      const help=document.createElement('p');
      help.className='ps-subject-help';
      help.textContent='選擇科目只供瀏覽參考，不會改變平台內容。';
      menu.append(help);
      window.SubjectContext.subjects.forEach(subject=>{
        const row=document.createElement('div');
        row.className='ps-subject-row';
        const button=document.createElement('button');
        button.type='button';
        button.textContent=subject.name+'科';
        button.setAttribute('aria-pressed',String(!!current && subject.key===current.key));
        button.addEventListener('click',()=>{
          window.SubjectContext.select(subject.key);
          render(desktop);
          render(mobileHeader);
          const next=container.querySelector('summary');
          next.focus();
        });
        row.append(button);
        if(subject.url){
          const link=document.createElement('a');
          link.href=subject.url;
          link.textContent='前往科目助理';
          link.setAttribute('aria-label','前往'+subject.name+'科助理');
          link.addEventListener('click',()=>window.SubjectContext.select(subject.key));
          row.append(link);
        }else{
          const status=document.createElement('span');
          status.textContent='科目助理連結尚未提供';
          row.append(status);
        }
        menu.append(row);
      });
      details.append(summary,menu);
      details.addEventListener('keydown',event=>{
        if(event.key==='Escape' && details.open){
          details.open=false;
          summary.focus();
        }
      });
      container.append(details);
    }

    render(desktop);
    render(mobileHeader);
    document.addEventListener('click',event=>{
      [desktop,mobileHeader].forEach(container=>{
        const details=container.querySelector('details');
        if(!details.contains(event.target)) details.open=false;
      });
    });
  }

  function mount(config){
    config=config || {};
    if(config.standalone || config.role==='standalone') return;

    const role=config.role || 'teacher';
    const preset=PRESETS[role];
    if(!preset) throw new Error('Unknown page shell role: '+role);
    const active=config.active || currentPage();
    const utilities=config.utilities || ['usageModal','demoNav'];
    document.body.classList.add(preset.roleClass);

    const sidebar=document.createElement('aside');
    if(role==='school-admin'){
      sidebar.className='ps-admin-sidebar';
      sidebar.innerHTML=
        '<div class="ps-admin-label">校務處（何主任）</div>'+
        '<div class="ps-admin-viewer">校務行政層級 · 校務處視圖</div>'+
        '<nav class="ps-admin-nav"><a href="roster.html"'+
          (active==='roster.html'?' class="active"':'')+'>校務處控制台</a></nav>'+
        '<div class="ps-admin-foot"><a href="index.html">← 返回 EdCity.ai</a></div>';
    }else{
      sidebar.className=role==='teacher'?'ps-sidebar':'ps-sidebar ps-role-sidebar';
      const userTag=utilities.includes('usageModal')?'button':'div';
      const userAttributes=userTag==='button'?' type="button" aria-label="用量與代幣" disabled':'';
      sidebar.innerHTML=
      '<div class="ps-logo">'+
        '<div class="ps-logo-image"><img src="edcity_logo.svg" alt="香港教育城 EdCity"></div>'+
        '<div class="ps-logo-sub">'+preset.subtitle+'</div>'+
        '<div class="ps-viewer-chip">'+preset.viewer+'</div>'+
      '</div>'+
      '<nav class="ps-nav">'+preset.nav.map(group=>
        '<div class="ps-nav-group'+(group.ideas?' ideas':'')+'" role="group" aria-label="'+group.label+'">'+
          '<h6>'+(group.ideas?'<svg class="ps-lab-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v6.5L4.6 18a2 2 0 0 0 1.7 3h11.4a2 2 0 0 0 1.7-3L14 9.5V3"/><path d="M7.2 14h9.6"/></svg>':'')+group.label+'</h6>'+
          group.items.map(item=>navItem(item,active)).join('')+
        '</div>'
      ).join('')+'</nav>'+
      '<'+userTag+' class="ps-user"'+userAttributes+'>'+
        '<div class="ps-avatar">'+preset.persona.avatar+'</div>'+
        '<div class="ps-meta"><b>'+preset.persona.name+'</b><span>'+preset.persona.detail+'</span></div>'+
      '</'+userTag+'>';
    }

    const main=document.querySelector('main');
    if(main) document.body.insertBefore(sidebar,main);
    else document.body.insertBefore(sidebar,document.body.firstChild);

    const mobileUser=role==='teacher'?addTeacherNavigation(sidebar,active,utilities):null;
    if(role==='teacher'){
      loadScript('subject-context.js').then(()=>addSubjectNavigation(sidebar))
        .catch(error=>console.error(error));
    }
    if(utilities.includes('usageModal')){
      loadScript('usage-modal.js').then(()=>{
        const user=sidebar.querySelector('button.ps-user');
        if(user) user.disabled=false;
        if(mobileUser) mobileUser.disabled=false;
        document.querySelectorAll('button[data-usage-trigger]').forEach(button=>{
          button.addEventListener('click',()=>window.openUsage(button));
          button.disabled=false;
        });
      }).catch(error=>console.error(error));
    }
    if(utilities.includes('demoNav')){
      loadScript('demo-nav.js').catch(error=>console.error(error));
    }
  }

  function setActive(active){
    document.querySelectorAll('.ps-sidebar .ps-nav a, .ps-mobile a').forEach(link=>{
      const current=link.getAttribute('href')===active;
      link.classList.toggle('active',current);
      if(current) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    const more=document.querySelector('.ps-more-button');
    if(more) more.classList.toggle('active',!!document.querySelector('.ps-mobile-more a.active'));
  }

  window.PageShell={mount,setActive};
})();
