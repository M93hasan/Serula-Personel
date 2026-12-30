import {workerData, parentPort} from 'node:worker_threads'
import {DatabaseSync} from 'node:sqlite'
import {handler} from '../service.ts'
const db=new DatabaseSync(workerData.path)
const gate=new Int32Array(workerData.gate)
const serve=handler(db,()=>1000)
parentPort.postMessage('ready')
Atomics.wait(gate,0,0,5000)
const response=await serve(new Request('https://test.invalid/events',{
  method:'POST',headers:{'Idempotency-Key':'race'},
  body:JSON.stringify({store:'one',action:'start',fix:{lat:0,lon:0,sampled:1000,accuracy:3}})
}),{company:'A',id:'e'})
db.close()
parentPort.postMessage(await response.json())
