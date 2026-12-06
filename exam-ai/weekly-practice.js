const storageKey = 'exam-weekly-practice-v1';
const dayFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit'
});

export function practiceDay() {
  return dayFormat.format(new Date());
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
  }];
  const day = plan.days.length;
  const review = plan.missed.filter(index => questions[index]).slice(0, 2);
  const rotated = questions.map((_, index) => (index + day) % questions.length);
  const indexes = day === 6 ? [...questions.keys()] : [...new Set([...review, ...rotated])].slice(0, 4);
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
