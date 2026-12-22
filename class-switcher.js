/* Shared interaction for the class selectors; each page owns its class data. */
(function(){
  const root = document.querySelector('.class-dd');
  const trigger = root.querySelector('#classBtn');
  const menu = root.querySelector('#classMenu');

  function setOpen(open, restoreFocus){
    menu.classList.toggle('show', open);
    trigger.setAttribute('aria-expanded', String(open));
    if(open){
      menu.querySelectorAll('.class-opt').forEach(option=>{
        option.setAttribute('aria-pressed', String(option.classList.contains('on')));
      });
    }else if(restoreFocus){
      trigger.focus();
    }
  }

  trigger.addEventListener('click', ()=>setOpen(!menu.classList.contains('show'), false));
  menu.addEventListener('click', event=>{
    const option = event.target.closest('.class-opt');
    if(!option) return;
    window.switchClass(option.dataset.c);
    setOpen(false, true);
  });
  document.addEventListener('click', event=>{
    if(!root.contains(event.target)) setOpen(false, false);
  });
  root.addEventListener('keydown', event=>{
    if(event.key==='Escape' && menu.classList.contains('show')){
      event.preventDefault();
      event.stopPropagation();
      setOpen(false, true);
    }
  });
})();
