(function(){
  const sidebar=document.querySelector('body > .sys-sidebar, body > .ps-admin-sidebar');
  if(!sidebar) throw new Error('School admin sidebar not found');
  const sourceNav=sidebar.querySelector('nav');
  const footerLink=sidebar.querySelector('.sys-sidebar-foot a, .ps-admin-foot a');
  if(!sourceNav || !footerLink) throw new Error('School admin navigation not found');

  const menu=document.createElement('details');
  menu.className='admin-mobile-nav';
  menu.style.backgroundColor=getComputedStyle(sidebar).backgroundColor;
  const summary=document.createElement('summary');
  const label=sidebar.dataset.mobileNavLabel || '學校行政導覽';
  summary.textContent=label;
  const nav=sourceNav.cloneNode(true);
  nav.setAttribute('aria-label',label);
  const active=nav.querySelector('a.active');
  if(active) active.setAttribute('aria-current','page');
  nav.appendChild(footerLink.cloneNode(true));
  menu.append(summary,nav);
  sidebar.after(menu);
  document.body.classList.add('admin-responsive');
})();
