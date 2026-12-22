'use strict'
const assert = require('node:assert/strict')
const vm = require('node:vm')
const {build,lessons,tests} = require('./darslar.cjs')
const sections = Object.fromEntries(lessons.map(r=>[r.group,{name:r.group,url:'/'+r.group}]))
assert.equal(lessons.length,20)
assert.equal(Object.keys(sections).length,8)
assert.equal(tests.length,2)
const questions = []
for (const r of lessons) {
  assert.equal(r.questions.length,2)
  questions.push(...r.questions)
}
for(const variant of tests){
  assert.equal(variant.length,10)
  questions.push(...variant)
}
assert.equal(new Set(questions.map(q=>q.split('|')[0])).size,60)
questions.forEach((q,i)=>{
  const parts=q.split('|')
  assert.equal(parts.length,i<40?5:6)
  assert.ok(parts.every(v=>v.trim()))
  assert.equal(new Set(parts.slice(1,-1)).size,parts.length-2)
})
const base='https://example.org'
const pages=build(base,sections)
assert.equal(pages.size,23)
const catalog=pages.get('/darslar').toString()
for(const item of lessons)assert.ok(catalog.includes('href="'+item.url+'"'))
let total=0
for(const [url,buf] of pages){
  const html=buf.toString()
  assert.ok(html.includes('rel="canonical" href="'+base+url+'"'))
  assert.equal(JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)[1]).url,base+url)
  assert.doesNotMatch(html,/undefined|noindex/)
  if(url==='/darslar')continue
  const items=Array.from(html.matchAll(/<fieldset[^>]*>([\s\S]+?)<\/fieldset>/g))
  assert.equal(items.length,url.startsWith('/testlar/')?10:2)
  for(const [,body] of items){
    assert.equal(body.split('data-answer').length,2)
    const correct=body.match(/data-answer>([^<]+)/)[1]
    assert.ok(body.includes('<b>'+correct+'</b>'))
    total++
  }
  new vm.Script(html.match(/<script>([\s\S]+?)<\/script>/)[1])
}
assert.equal(total,60)
console.log('PASS · 20 lessons, two variants, 60 answer keys, canonical and JSON-LD')
