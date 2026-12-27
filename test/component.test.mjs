import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import manifest from '../component/component.json' with {type:'json'}
import api from '../component/connectors/airtable.json' with {type:'json'}
import mcp from '../component/connectors/airtableagent.json' with {type:'json'}
import view from '../component/views/grid.json' with {type:'json'}
import widget from '../component/widgets/snapshot.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import preview from './fixtures/preview.json' with {type:'json'}

const flatten = controls => controls.flatMap(c => [c,...flatten(c.children ?? [])])
const controls = flatten(view.layout)

test('Host v1 API and separate MCP only expose scoped operations',()=>{
  assert.equal(manifest.id,'airtable')
  assert.equal(manifest.minAidesVersion,'0.8.6')
  for(const [connector,id,origin] of [[api,'airtable','https://api.airtable.com'],[mcp,'airtableagent','https://mcp.airtable.com']]){
    assert.deepEqual(connector.connections,[{id,origin}])
    for(const op of connector.operations){
      assert.equal(op.connection,id)
      assert.deepEqual(op.resources,['grid'])
      assert.deepEqual(op.execution,{adapter:'host',version:1,capability:'service',action:op.effects[0],profile:{id}})
      assert.equal(op.effects[1],'outbound')
      assert.equal(op.input.additionalProperties,false)
      assert.equal(op.output.additionalProperties,false)
      for(const key of ['url','headers','formula','path','tool','scope','token','body','method'])assert.ok(!Object.hasOwn(op.input.properties,key))
    }
  }
  assert.deepEqual(mcp.operations.map(op=>[op.id,op.availability,op.effects]),[['search',['agent'],['read','outbound']]])
})

test('Write review is anchored to one cell, resource, schema and observed row',()=>{
  assert.deepEqual(api.operations.filter(op=>op.effects[0]!=='read').map(op=>op.id),['create','update'])
  const children=flatten(controls.find(c=>c.type==='table' && c.source==='records').children)
  for(const action of view.actions){
    const op=api.operations.find(op=>op.id===action.operation)
    assert.deepEqual(Object.keys(op.input.properties).sort(),Object.keys(action.input).sort())
    if(action.id!=='create'){
      assert.equal(action.input.id,'$row.id')
      assert.ok(children.some(c=>c.type==='button' && c.action===action.id))
    }
    if(op.effects[0]==='read')continue
    assert.deepEqual(op.availability,['view','agent'])
    for(const k of ['resource','schema','field','value'])assert.ok(op.input.required.includes(k))
    if(action.id==='update'){
      assert.equal(action.input.before,'$row.cells')
      assert.equal(action.input.version,'$row.version')
      assert.equal(action.input.clear,'$state.clear')
      assert.equal(view.state.clear,false)
    }
    assert.ok(controls.some(c=>c.type==='result' && c.action===action.id && c.fields.includes('status')))
  }
})

test('View filters use stable IDs. Widget has no mutations or automatic pagination',()=>{
  for(const id of ['sort','filter','compare','edit','initial']){
    const picker=controls.find(c=>c.id===id)
    assert.deepEqual(picker.fields,['id','choice'])
    assert.equal(picker.source,'catalog')
    assert.ok(preview.catalog.items.every(f=>f.choice.includes(f.id)))
  }
  assert.ok(controls.find(c=>c.id==='predicate').options.includes('belowField'))
  for(const source of [...view.dataSources,...widget.dataSources]){
    assert.ok(preview[source.id].items.length)
    assert.equal(api.operations.find(op=>op.id===source.operation).effects[0],'read')
  }
  assert.equal(widget.target,'grid')
  assert.deepEqual(widget.actions,[])
  assert.equal(preview.summary.status,'partial')
  assert.deepEqual(api.operations.filter(op=>op.availability.includes('widget')).map(op=>op.id),['summary'])
  assert.equal(view.chat[0].mode,'temporary')
  for(const field of ['asOf','status'])assert.ok(flatten(widget.layout).some(c=>c.fields?.includes(field)))
})

test('Both languages cover controls, connection help, recovery and no replay',()=>{
  assert.deepEqual(Object.keys(en).sort(),Object.keys(zh).sort())
  for(const [,key] of JSON.stringify([view,widget]).matchAll(/@l10n:([\w.-]+)/g))assert.ok(en[key] && zh[key],key)
  for(const locale of [en,zh])for(const key of ['connector.airtable.resourceHint','connector.airtableagent.resourceHint','empty','error','ack'])assert.ok(locale[key].length>=10)
  const skill=readFileSync(new URL('../component/skills/inventory/SKILL.md',import.meta.url),'utf8')
  for(const text of ['belowField','Never resubmit','不重发','只读 MCP'])assert.ok(skill.includes(text))
})

test('Snapshot sizes show localized stock counts and reorder points from the synthetic grid',()=>{
  assert.equal(widget.size,'medium')
  const {version,variants,sample}=widget.widgetPresentation
  assert.equal(version,1)
  assert.deepEqual(variants,{small:{maxRows:1},medium:{maxRows:3},large:{maxRows:6}})
  assert.equal(sample.rows.length,preview.summary.items.length)
  for(const [index,row] of sample.rows.entries()){
    const {title,cells}=preview.summary.items[index]
    const count=cells.match(/^Available = (\d+)$/m)[1]
    const minimum=cells.match(/^Minimum = (\d+)$/m)[1]
    assert.deepEqual(Object.keys(row).sort(),['detail','title','value'])
    for(const ref of Object.values(row))assert.match(ref,/^@l10n:widget\.snapshot\.sample\.[a-z]+\.(title|value|detail)$/)
    const key=ref=>ref.slice('@l10n:'.length)
    assert.equal(en[key(row.title)],title)
    assert.match(zh[key(row.title)],/\p{Script=Han}/u)
    for(const locale of [en,zh]){
      assert.equal(locale[key(row.value)].match(/\d+/)[0],count)
      assert.equal(locale[key(row.detail)].match(/\d+/)[0],minimum)
    }
  }
})
