const documentNav=document.querySelector('.layout > nav');
if(documentNav){
  const navHint=document.createElement('p');
  navHint.className='document-nav-hint';
  navHint.textContent='Scroll to explore sections.';
  documentNav.querySelector('.brand').after(navHint);
  documentNav.tabIndex=0;
  documentNav.setAttribute('aria-label','Document sections');
}

document.querySelectorAll('main table').forEach(table=>{
  const hint=document.createElement('p');
  hint.className='document-table-hint';
  hint.textContent='Scroll horizontally to see the full table.';
  const wrapper=document.createElement('div');
  wrapper.className='document-table-scroll';
  wrapper.setAttribute('role','region');
  wrapper.setAttribute('aria-label','Scrollable table');
  wrapper.tabIndex=0;
  table.before(hint,wrapper);
  wrapper.append(table);
});
