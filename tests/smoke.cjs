// Run from the repository root with Node 22 or newer. No third-party packages.
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const source = ['writer.js', 'letters.js', 'app.js']
  .map(file => fs.readFileSync('docs/' + file, 'utf8')).join('\n')
const context = {
  assert, crypto: require('node:crypto').webcrypto, TextEncoder, Blob,
  document: { querySelector: () => ({}) }, localStorage: {},
  indexedDB: {open: () => ({})},
  dictionary: fs.readFileSync('docs/english.txt', 'utf8')
}
vm.runInNewContext(source + `
data = sample()
assert.equal(data.jobs.length, 6)
assert.equal(due().length, 2)
assert.equal(predict('Review my résumé'), 1)
assert.equal(predict('Who should I contact?'), 4)
const rate = {payRate:'37.50', payMax:'39', payPeriod:'Hourly'}
assert.equal(normalizePay(rate), undefined)
assert.equal(payText(rate), '$37.50–$39/hr')
assert.ok(normalizePay({...rate,payMax:'22'}))
const j = data.jobs[0]
const body = letterTemplate(j, find('res', j.rid), find('contacts', j.cid))
assert.ok(body.includes('Maya Chen') && body.includes('Power BI'))
assert.ok(letterDoc(body).size > 1000)
trainLexicon(dictionary)
assert.ok(writingIssues('I have experiance.', 'summary').some(x=>x.after==='experience'))
assert.ok(writingIssues('I use sql.', 'summary').some(x=>x.after==='SQL'))
`, context)
console.log('Passed sample data, follow-ups, coaching, pay, letters and writing checks.')
