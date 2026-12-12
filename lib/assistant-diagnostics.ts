const errorLabel=(value:unknown)=>typeof value==='string'&&/^[a-z][a-z0-9_]{0,79}$/.test(value)?value:null;
const record=(value:unknown):Record<string,unknown>=>value!==null&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:{};

// Provider messages can echo credentials or request content. Log identifiers only.
export async function openAIErrorMetadata(response:Response){
 const body:unknown=await response.json().catch(()=>null);
 const error=record(record(body).error);
 const requestId=response.headers.get('x-request-id');
 return {
  status:response.status,
  code:errorLabel(error.code),
  type:errorLabel(error.type),
  requestId:requestId&&/^req_[A-Za-z0-9_-]{1,150}$/.test(requestId)?requestId:null,
 };
}
