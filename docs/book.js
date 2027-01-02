/* 차례, 읽은 자리, 앞뒤 장 */
const BOOK = [
 ['1부', '지금의 AI와 교육', [
  [1,'AI교육 2026','AI와 함께 살아가는 교실'],
  [2,'IT 교육의 역사','새 기술을 학교에 들일 때 되풀이된 일'],
  [3,'챗봇 다음의 AI','피지컬 AI와 자율 에이전트'],
  [4,'AGI와 특이점 논의','교육에서 믿을 것과 의심할 것'],
  [5,'정보 권력과 디지털 시민성','알고리즘과 딥페이크 시대의 시민 교육']]],
 ['2부', '교육 시스템 다시 짜기', [
  [6,'AI, 교사, 학습자','세 주체의 새 역할'],
  [7,'AI와 함께 배우기','학생이 질문을 설계하는 법'],
  [8,'AI와 함께 가르치기','행정 시간을 줄여 학생을 만나기'],
  [9,'평가의 변화','결과물에서 사고 과정으로'],
  [10,'책임 있는 AI 교육 거버넌스','데이터 주권, 편향, 안전']]],
 ['3부', '생애 단계별 적용', [
  [11,'K-12 ① 포용적 교육','기초학력 보정과 느린 학습자 지원'],
  [12,'K-12 ② 융합과 창작','탐구형·메이커형 AI 프로젝트 수업'],
  [13,'고등교육의 전환','전공 융합, 연구 윤리, 학사 운영'],
  [14,'직업·전환 교육','현장의 문제를 해결하는 역량'],
  [15,'평생교육과 시민 문해력','고령층, 소상공인, 디지털 소외계층']]],
 ['4부', '국가 정책과 생태계', [
  [16,'교육행정의 초자동화','데이터에 바탕을 둔 정책'],
  [17,'교원 자격과 양성','AI를 지휘하는 교사 기르기'],
  [18,'공교육과 에듀테크','기업과 협력하되 종속되지 않기'],
  [19,'결론','인간을 위한 도구'],
  [20,'용어 사전','부록']]]
];
(function(){
 const ALL = BOOK.flatMap(p => p[2].map(c => ({n:c[0], t:c[1], s:c[2], part:p[0]+'. '+p[1]})));
 const store = {
  get(k, d){ try { return JSON.parse(localStorage.getItem(k)) || d; } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
 };
 const pos = store.get('ai26_pos', {}), last = store.get('ai26_last', 0);
 const num = n => n === 20 ? '부록' : n + '장';
 function tocHTML(cur){
  return BOOK.map(p => `<section class="toc-part"><h2><span>${p[0]}</span> ${p[1]}</h2><ol>${p[2].map(([n,t,s]) => {
   const r = pos[n] || 0, done = r >= .9;
   const state = done ? '<em class="done">읽음</em>' : r > .03 ? `<em>${Math.round(r*100)}%</em>` : '';
   return `<li><a href="chapter-${n}.html"${n===cur?' aria-current="page"':''}><b>${n===20?'·':n}</b><span><strong>${t}</strong><small>${s}</small></span>${state}</a></li>`;
  }).join('')}</ol></section>`).join('');
 }
 const toc = document.getElementById('toc');
 if (toc) {
  toc.innerHTML = tocHTML(0);
  const go = document.getElementById('resume');
  if (last && ALL[last-1]) {
   const r = pos[last] || 0;
   const n = r >= .9 && last < 20 ? last + 1 : last;
   go.href = `chapter-${n}.html`;
   go.innerHTML = `<strong>${num(n)} 이어 읽기</strong><span>${ALL[n-1].t}</span>`;
  }
  return;
 }
 const cur = +document.body.dataset.chapter;
 if (!cur) return;
 const bar = document.querySelector('.progress i'), art = document.querySelector('.article-content');
 const side = document.getElementById('drawer'), open = document.getElementById('open-toc');
 side.querySelector('.drawer-toc').innerHTML = tocHTML(cur);
 const toggle = on => { side.hidden = !on; document.body.classList.toggle('lock', on); open.setAttribute('aria-expanded', on);
  if (on) side.querySelector('[aria-current]').scrollIntoView({block:'center'}); };
 open.addEventListener('click', () => toggle(true));
 side.addEventListener('click', e => { if (e.target === side || e.target.closest('.close')) toggle(false); });
 addEventListener('keydown', e => { if (e.key === 'Escape' && !side.hidden) toggle(false); });

 /* 절 목록 */
 const heads = [...art.querySelectorAll(':scope > h2')];
 const list = document.getElementById('sections');
 if (heads.length > 1) list.querySelector('ol').innerHTML = heads.map((h,i) => { h.id = h.id || 's' + (i+1); return `<li><a href="#${h.id}">${h.textContent.replace(/^\d+\.\s*/,'')}</a></li>`; }).join('');
 else list.remove();

 /* 읽은 자리: 본문 안에서 화면 아래쪽이 어디까지 갔는지 */
 const end = document.getElementById('body-end');
 const ratio = () => { const a = art.offsetTop, b = end.offsetTop - innerHeight; return Math.max(0, Math.min(1, (scrollY - a + 80) / Math.max(1, b - a + 80))); };
 const before = pos[cur] || 0, y = store.get('ai26_y', {})[cur] || 0;
 if (y > innerHeight && before < .97 && !location.hash) {
  const jump = document.getElementById('jump');
  jump.hidden = false;
  jump.querySelector('button').addEventListener('click', () => { scrollTo(0, y); jump.hidden = true; });
  addEventListener('scroll', () => { if (scrollY > innerHeight * .8) jump.hidden = true; }, {passive:true});
 }
 let t = 0, moved = false;
 const save = () => { if (!moved) return; const r = ratio(), p = store.get('ai26_pos', {}), ys = store.get('ai26_y', {});
  p[cur] = Math.max(p[cur] || 0, +r.toFixed(3)); if (scrollY > innerHeight) ys[cur] = Math.round(scrollY);
  store.set('ai26_pos', p); store.set('ai26_y', ys); };
 addEventListener('scroll', () => { moved = true; bar.style.transform = `scaleX(${ratio()})`; clearTimeout(t); t = setTimeout(save, 250); }, {passive:true});
 addEventListener('pagehide', save);
 store.set('ai26_last', cur);
})();
