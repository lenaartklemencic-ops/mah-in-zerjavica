const figure=document.querySelector('figure'),slider=figure.querySelector('input');
const buttons=document.querySelectorAll('button'),scenes=figure.querySelectorAll('div');
function compare(){
  const v=slider.valueAsNumber;
  figure.style.setProperty('--pos',v+'%');
  figure.classList.toggle('hide',v===0||v===100);
  slider.setAttribute('aria-valuetext',v+' % prej, '+(100-v)+' % zdaj');
}
buttons.forEach((button,index)=>button.addEventListener('click',()=>{
  scenes.forEach((scene,i)=>{
    scene.hidden=i!==index;
    buttons[i].setAttribute('aria-pressed',String(i===index));
  });
}));
slider.addEventListener('input',compare);
compare();
