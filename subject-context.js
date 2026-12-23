(function(){
  const subjects=[
    {key:'chinese', name:'中文', en:'CHINESE', accent:'var(--ec-red)', tile:'📖', url:null},
    {key:'english', name:'英文', en:'ENGLISH', accent:'var(--ec-blue)', tile:'🔤', url:null},
    {key:'science', name:'科學', en:'SCIENCE', accent:'var(--ec-green)', tile:'🔬', url:null}
  ];
  const storageKey='edcity.subject';

  function current(){
    const key=sessionStorage.getItem(storageKey);
    if(key===null) return null;
    const subject=subjects.find(item=>item.key===key);
    if(!subject) console.warn('Unknown saved subject');
    return subject || null;
  }

  function select(key){
    const subject=subjects.find(item=>item.key===key);
    if(!subject) throw new Error('Unknown subject: '+key);
    sessionStorage.setItem(storageKey,key);
    return subject;
  }

  window.SubjectContext={subjects,current,select};
})();
