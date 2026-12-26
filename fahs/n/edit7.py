exec(open('/root/lab/g4/n/edit1.py').read().split("ed('index.html'")[0])
ed('ui2.js',[
 ("  window.Say=t=>Adawat.toast(t);\n","""  window.Say=t=>Adawat.toast(t);
  // a day to choose: the phone's own calendar opens, and the day chosen stands in Arabic words and figures over the browser's field, which writes it in the phone's language
  const dayT=v=>{ const m=/^(\\d{4})-(\\d\\d)-(\\d\\d)$/.exec(v||''); return m?new Date(+m[1],m[2]-1,+m[3]).toLocaleDateString('ar-EG-u-nu-arab-ca-gregory',{day:'numeric',month:'long',year:'numeric'}):'اختر التاريخ'; };
  window.ArDate=(id,v,min)=>'<span class="adt"><input type="date" id="'+id+'"'+(min?' min="'+min+'"':'')+' value="'+v+'"><b aria-hidden="true"><i>'+dayT(v)+'</i>'+Rmz.svg('plan',null,20)+'</b></span>';
  for(const e of ['input','change']) document.addEventListener(e,x=>{ const s=x.target.closest&&x.target.closest('.adt'); if(s) s.querySelector('i').textContent=dayT(x.target.value); },true);
  document.addEventListener('click',x=>{ if(x.target.matches&&x.target.matches('.adt input')) try{ x.target.showPicker(); }catch(e){} });
"""),
])
t=open(B+'ui2.js').read()
i=t.index(".askD"); print(t[i-200:i+300])
