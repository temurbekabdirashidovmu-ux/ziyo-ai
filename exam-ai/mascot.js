export function helperMarkup(){
  return '<aside class="exam-helper" data-mood="ready" aria-label="Exam AI yordamchisi"><div class="helper-character" aria-hidden="true"><span class="helper-antenna"></span><span class="helper-screen"><i></i><i></i><b></b></span></div><div class="helper-copy"><strong>Ziyo</strong><p role="status"></p><button type="button" class="secondary helper-check" hidden>Javobimni tekshir</button></div></aside>';
}

export function helperReact(root,mood,message,onCheck){
  const helper=root.querySelector('.exam-helper');
  if(!helper)return;
  helper.dataset.mood=mood;
  helper.querySelector('[role="status"]').textContent=message;
  const button=helper.querySelector('.helper-check');
  button.hidden=!onCheck;
  button.onclick=onCheck||null;
}
