'use strict'
const assert = require('node:assert/strict')
const vm = require('node:vm')
const {build,lessons,tests} = require('./darslar.cjs')
const sections = Object.fromEntries(lessons.map(r=>[r.group,{name:r.group,url:'/'+r.group}]))
assert.equal(lessons.length,50)
assert.equal(Object.keys(sections).length,8)
assert.equal(tests.length,2)
const questions = []
for (const r of lessons) {
  assert.ok([2,3,4].includes(r.questions.length))
  assert.ok([r.title,r.intro,r.rule,r.example,r.task].every(v=>v.trim()&&!v.includes('|')))
  assert.match(r.url,/^\/maqolalar\/[a-z0-9-]+$/)
  questions.push(...r.questions)
}
assert.equal(new Set(lessons.map(l=>l.url)).size,50)
assert.equal(questions.length,140)
const added = lessons.slice(20)
for(const group of ['ona-tili','matematika','ingliz-tili','nemis-tili','mantiq']){
  const rows=added.filter(l=>l.group===group)
  assert.equal(rows.length,6)
  assert.equal(rows.flatMap(l=>l.questions).length,20)
}
for(const variant of tests){
  assert.equal(variant.length,10)
  questions.push(...variant)
}
assert.equal(new Set(questions.map(q=>q.split('|')[0])).size,160)
questions.forEach((q,i)=>{
  const parts=q.split('|')
  assert.equal(parts.length,i<140?5:6)
  assert.ok(parts.every(v=>v.trim()))
  assert.equal(new Set(parts.slice(1,-1)).size,parts.length-2)
})
const base='https://example.org'
const pages=build(base,sections)
assert.equal(pages.size,53)
const catalog=pages.get('/darslar').toString()
assert.match(catalog,/50 ta qisqa dars va 140 ta izohli savol/)
for(const item of lessons)assert.ok(catalog.includes('href="'+item.url+'"'))
let total=0
for(const [url,buf] of pages){
  const html=buf.toString()
  assert.ok(html.includes('rel="canonical" href="'+base+url+'"'))
  assert.equal(JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)[1]).url,base+url)
  assert.doesNotMatch(html,/undefined|noindex/)
  if(url==='/darslar')continue
  const items=Array.from(html.matchAll(/<fieldset[^>]*>([\s\S]+?)<\/fieldset>/g))
  assert.equal(items.length,url.startsWith('/testlar/')?10:lessons.find(l=>l.url===url).questions.length)
  for(const [,body] of items){
    assert.equal(body.split('data-answer').length,2)
    const correct=body.match(/data-answer>([^<]+)/)[1]
    assert.ok(body.includes('<b>'+correct+'</b>'))
    total++
  }
  new vm.Script(html.match(/<script>([\s\S]+?)<\/script>/)[1])
}
assert.equal(total,160)
console.log('PASS · 50 lessons, two variants, 160 answer keys, canonical and JSON-LD')
