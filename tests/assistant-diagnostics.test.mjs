import assert from 'node:assert/strict';
import {test} from 'node:test';
import {openAIErrorMetadata} from '../lib/assistant-diagnostics.ts';

test('preserves the upstream rejection code and support request ID',async()=>{
 const response=Response.json({error:{code:'insufficient_quota',type:'invalid_request_error'}},{status:429,headers:{'x-request-id':'req_example123'}});
 assert.deepEqual(await openAIErrorMetadata(response),{status:429,code:'insufficient_quota',type:'invalid_request_error',requestId:'req_example123'});
});

test('never includes provider messages, keys, or invoice content in diagnostics',async()=>{
 const response=Response.json({error:{code:'invalid_api_key',type:'invalid_request_error',message:'Incorrect API key: sk-test-credential. Invoice INV-private, customer private.'},input:'private invoice records'},{status:401});
 const metadata=await openAIErrorMetadata(response);
 assert.deepEqual(metadata,{status:401,code:'invalid_api_key',type:'invalid_request_error',requestId:null});
 assert.doesNotMatch(JSON.stringify(metadata),/sk-test|INV-private|customer|records/);
});

test('handles a non-JSON upstream rejection without hiding its HTTP status',async()=>{
 assert.deepEqual(await openAIErrorMetadata(new Response('Bad Gateway',{status:502})),{status:502,code:null,type:null,requestId:null});
});

test('rejects unexpected content in identifier fields',async()=>{
 const response=Response.json({error:{code:'sk-test-credential',type:['private invoice data']}},{status:400,headers:{'x-request-id':'private-customer-info'}});
 assert.deepEqual(await openAIErrorMetadata(response),{status:400,code:null,type:null,requestId:null});
});
