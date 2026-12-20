(() => {
  const panel = document.querySelector('.showroom');
  const buttons = panel.querySelectorAll('.gift-filter button');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const option of buttons) {
        option.setAttribute('aria-pressed', String(option === button));
        document.getElementById(option.getAttribute('aria-controls')).hidden = option !== button;
      }
    });
  }

  const reel = panel.querySelector('.gift-reel');
  const clip = panel.querySelector('video');
  const toggle = panel.querySelector('.gift-motion');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let stopped = motion.matches, visible = false, direction = 1, position = 0;
  let frame = 0, last = 0, dragging = false, resumeAt = 0;
  function glide(now) {
    const dt = Math.min(now - last, 60);
    last = now;
    if (!dragging && !reel.matches(':hover,:focus-within') && now > resumeAt) {
      const max = reel.scrollWidth - reel.clientWidth;
      if (Math.abs(reel.scrollLeft - position) > 1) position = reel.scrollLeft;
      position += dt * .026 * direction;
      if (position >= max || position <= 0) direction *= -1;
      position = Math.min(max, Math.max(0, position));
      reel.scrollLeft = position;
    }
    frame = requestAnimationFrame(glide);
  }
  function update() {
    cancelAnimationFrame(frame);
    const label = stopped ? 'Включить анимацию' : 'Остановить анимацию';
    toggle.title = label;
    toggle.setAttribute('aria-label', label);
    toggle.classList.toggle('paused', stopped);
    if (!visible || stopped || document.hidden) {clip.pause();return}
    clip.muted = true;
    clip.play().catch(()=>{});
    last = performance.now();
    frame = requestAnimationFrame(glide);
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => { stopped = !stopped;update() });
  motion.addEventListener('change', () => {stopped = motion.matches;update()});
  reel.addEventListener('pointerdown', () => {dragging=true});
  const endDrag = () => {dragging=false;resumeAt=performance.now()+2400};
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  reel.addEventListener('wheel', endDrag, {passive:true});
  document.addEventListener('visibilitychange',update);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(panel.querySelector('.gift-hero'));
})();

// Local portfolio demo. Match interests with the same 12 items shown in this case.
(() => {
  const panel = document.querySelector('.assist');
  const buttons = [...panel.querySelectorAll('button[data-prompt]')];
  const prompt = panel.querySelector('textarea');
  const result = panel.querySelector('.assist-answer');
  const examples = {
    home: prompt.value,
    mama: 'Маме на день рождения. Она собирает семейные фотографии. До 5 000 ₽.',
    pair: 'У нас годовщина. Хочется собрать историю наших путешествий. Бюджет 6 000 ₽.'
  };
  const stock = [
    ['mama',4800,true,/мам|семейн.*фото|фото.*семейн|бабуш/,/воспомин|фото|истори|юбилей|журнал/, 'Семейные снимки и личные истории можно собрать в один выпуск.'],
    ['couple',4800,true,/годовщин|пар[уыае]|свадьб|мужу|парн[юя]|вдво[её]м/,/поезд|путешеств|романти|наших|фото|журнал/, 'В журнале для двоих можно рассказать об общих поездках и памятных датах.'],
    ['bloom',1190,false,/свеч|аромат|цвет|уют|декор/,/дом|уют|подруг|сестре|маме|день рожден|интерьер/, 'Цветочная коллекция свечей для тех, кто любит создавать уют дома.'],
    ['xmas',1190,true,/новы.*год|рождеств|новогод|зимн/,/дом|свеч|аромат|уют|декор|коллег/, 'Зимняя ароматическая свеча для уютных вечеров и праздничного стола.'],
    ['kosmos',10000,true,/ваз[ауоы]|букет|цвет|растен/,/интерьер|керамик|декор|дом/, 'Небольшая керамическая ваза для любимых цветов.'],
    ['sharik',5500,true,/подсвечник|интерьер|керамик/,/декор|спокойн|практич|дом|уют/, 'Керамический подсвечник для сервировки стола и домашних вечеров.'],
    ['birthday',6000,true,/день рожден|дню рожден|юбиле|именин/,/фото|подруг|юмор|журнал|выпуск/, 'Можно собрать поздравления и фотографии друзей в персональный журнал.'],
    ['pinterest',7200,true,/пинтерест|pinterest|фотограф|фото|стил|мод[ауые]/,/подруг|сестр|девуш|журнал/, 'Фотографии и личные подборки станут страницами собственного глянцевого журнала.'],
    ['b012',24990,false,/звезд|подвеск|космос|астроном/,/украшени|романти|годовщин|девуш/, 'Подвеска с Полярной звездой для тех, кому близка тема космоса.'],
    ['brooch-heart',11700,false,/сердц|брош|украшени|аксессуар/,/романти|мод[уа]|стил|девуш/, 'Брошь в форме сердца можно носить на жакете или пальто.'],
    ['brooch-bear',14300,false,/мишк|медвед|пират|животн/,/брош|юмор|украшени|звер/, 'Керамическая брошь в виде мишки для любителей необычных аксессуаров.'],
    ['brooch-doll',14300,false,/ягод|неваляш|народн|кукл/,/брош|украшени|керамик/, 'Брошь в виде неваляшки с ягодной росписью и деталями из платины.']
  ];
  const number = new Intl.NumberFormat('ru-RU');
  function choose() {
    const text=prompt.value.trim().toLowerCase().replaceAll('ё','е').replace(/[\u00A0\u202F]/g,' ');
    const budget = text.match(/(?:до|максимум|бюджет|не дороже|около|примерно|в пределах)\s*[:—-]?\s*(\d+(?: \d{3})?)(?:[,.](\d+))?\s*(тыс|к(?![а-я]))?/) ||
      text.match(/(\d+(?: \d{3})?)(?:[,.](\d+))?\s*(тыс|к(?![а-я])|руб|₽)/);
    const limit=budget ? Number(budget[1].replace(/ /g,'')+'.'+(budget[2]||'0')) * (/тыс|к/.test(budget[3]||'')?1000:1) : Infinity;
    const matches=stock.map(item=>{
      const [,price,,interest,extra]=item;
      const score = (interest.test(text)?4:0) + (extra.test(text)?2:0);
      return { item, score:price<=limit?score:0 };
    }).filter(row=>row.score>0).sort((a,b)=>b.score-a.score);
    result.replaceChildren();
    if (!matches.length) {
      const empty=document.createElement('p');
      empty.textContent='В этой подборке нет точного совпадения. Попробуйте изменить бюджет, добавить увлечение или пройти полный тест.';
      result.append(empty);
      return;
    }
    const [key,price,from,,,why] = matches[0].item;
    const item=document.querySelector('.gift-track a[href$="?p='+key+'"]');
    const card=document.createElement('a');
    card.href=item.href;card.target='_blank';card.rel='noopener';
    const img=item.querySelector('img').cloneNode();
    img.loading='eager';
    const copy=document.createElement('div');
    const cost=document.createElement('span');
    cost.className='price';
    cost.textContent=item.querySelector('span').textContent+' · '+(from?'от ':'')+number.format(price)+' ₽';
    const title=document.createElement('strong');
    title.textContent=item.querySelector('b').textContent;
    const reason=document.createElement('span');
    reason.className='reason';reason.textContent=why;
    copy.append(cost,title,reason);card.append(img,copy);result.append(card);
  }
  for(const button of buttons)button.addEventListener('click',()=>{
    for(const option of buttons)option.setAttribute('aria-pressed',String(option===button));
    prompt.value=examples[button.dataset.prompt];
    choose();
  });
  prompt.addEventListener('input',()=>{
    for(const option of buttons)option.setAttribute('aria-pressed','false');
    result.replaceChildren();
  });
  panel.querySelector('form').addEventListener('submit',event=>{event.preventDefault();choose()});
  choose();
})();
