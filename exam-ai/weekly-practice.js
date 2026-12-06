import {weeklyQuestions} from './weekly-questions.js';
const storageKey = 'exam-weekly-practice-v1';
const dayFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit'
});

export function practiceDay(date = new Date()) {
  const fields=Object.fromEntries(dayFormat.formatToParts(date).map(part=>[part.type,part.value]));
  return fields.year+'-'+fields.month+'-'+fields.day;
}

export function readWeeklyPlans() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || '{}') || {};
  } catch {
    return {};
  }
}

export function writeWeeklyPlans(plans) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(plans));
    return true;
  } catch {
    return false;
  }
}

export function weeklySession(pack, bonus, plan) {
  const questions = [...pack.qs, {
    q: bonus.q, o: bonus.o, a: bonus.a, why: bonus.why, topic: 'Kun savoli'
  }, ...weeklyQuestions[pack.packId]];
  const day = plan.days.length;
  const previous = plan.missed.filter(index => questions[index] && index < day+6).slice(0, 2);
  const fresh = day===6 ? [12,13] : [day+6,day];
  const earlier = Array.from({length:day+6},(_,index)=>(index+day)% (day+6));
  const indexes = [...new Set([...fresh,...previous,...earlier])].slice(0, day===6?6:4);
  return {...pack, weeklyDay:day+1, indexes, qs:indexes.map(index=>questions[index])};
}

export function completeWeeklySession(plan, session, score, today) {
  if (plan.days.length !== session.weeklyDay-1 || plan.days.at(-1)?.date >= today) return null;
  const missed = new Set(plan.missed);
  session.indexes.forEach((original,index)=>{
    if(session.answers[index]===session.qs[index].a)missed.delete(original);
    else missed.add(original);
  });
  return {
    ...plan, missed:[...missed],
    days:[...plan.days,{date:today,score,total:session.qs.length}]
  };
}
