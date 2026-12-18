import {createHmac} from 'node:crypto';
import {db} from './db';
import {orderEmail} from './email';
export function enabled(method:string){return method==='COD'||(method==='eSewa'&&process.env.ESEWA_TEST_ENABLED==='true'&&!!process.env.ESEWA_TEST_SECRET)||(method==='Khalti'&&!!process.env.KHALTI_TEST_SECRET);}
function base(){return new URL(process.env.APP_URL||'http://localhost:3000').origin;}
async function khalti(path:string,body:object){const r=await fetch('https://dev.khalti.com/api/v2/epayment/'+path+'/',{method:'POST',headers:{Authorization:'Key '+process.env.KHALTI_TEST_SECRET,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(15000),cache:'no-store'});const j=await r.json();if(!r.ok&&!(path==='lookup'&&r.status===400&&['Expired','User canceled'].includes(j.status)))throw Error('Khalti request not confirmed');return j;}
export async function startPayment(order:{id:string;total:number;payment:string}){
 const callback=base()+'/api/payment/return?order='+encodeURIComponent(order.id);
 if(order.payment==='eSewa'){
 const fields:Record<string,string>={amount:String(order.total),tax_amount:'0',total_amount:String(order.total),transaction_uuid:order.id,product_code:'EPAYTEST',product_service_charge:'0',product_delivery_charge:'0',success_url:callback+'&result=success',failure_url:callback+'&result=failure',signed_field_names:'total_amount,transaction_uuid,product_code'};
 fields.signature=createHmac('sha256',process.env.ESEWA_TEST_SECRET!).update(`total_amount=${fields.total_amount},transaction_uuid=${order.id},product_code=EPAYTEST`).digest('base64');return {formUrl:'https://rc-epay.esewa.com.np/api/epay/main/v2/form',fields};
 }
 const j=await khalti('initiate',{return_url:callback,website_url:base(),amount:order.total*100,purchase_order_id:order.id,purchase_order_name:'Baibhavi Fashion Hub order'});
 if(typeof j.pidx!=='string'||typeof j.payment_url!=='string'||new URL(j.payment_url).origin!=='https://test-pay.khalti.com')throw Error('Unexpected gateway response');
 await db.order.update({where:{id:order.id},data:{gatewayRef:j.pidx}});return {redirect:j.payment_url};
}
export async function verifyPayment(id:string){const order=await db.order.findUnique({where:{id}});if(!order||!['eSewa','Khalti'].includes(order.payment))throw Error('Invalid payment');if(order.paymentStatus==='Paid')return 'Paid';if(order.paymentStatus==='Failed')return 'Failed';let ref:string|undefined;let terminal=false;
 if(order.payment==='eSewa'){
 if(!enabled('eSewa'))throw Error('Gateway not configured');const q=new URLSearchParams({product_code:'EPAYTEST',total_amount:String(order.total),transaction_uuid:order.id});const r=await fetch('https://rc.esewa.com.np/api/epay/transaction/status/?'+q,{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('Status unavailable');const j=await r.json();if(j.product_code!=='EPAYTEST'||j.transaction_uuid!==order.id||Number(String(j.total_amount).replaceAll(',',''))!==order.total)throw Error('Payment mismatch');if(j.status==='COMPLETE'&&typeof j.ref_id==='string'&&j.ref_id)ref=j.ref_id;terminal=j.status==='CANCELED';
 }else if(order.payment==='Khalti'&&order.gatewayRef){if(!enabled('Khalti'))throw Error('Gateway not configured');const j=await khalti('lookup',{pidx:order.gatewayRef});if(j.pidx!==order.gatewayRef||j.total_amount!==order.total*100)throw Error('Payment mismatch');if(j.status==='Completed'&&typeof j.transaction_id==='string'&&j.transaction_id)ref=j.transaction_id;terminal=['Expired','User canceled'].includes(j.status);}
 if(ref){const changed=await db.order.updateMany({where:{id,paymentStatus:'Unpaid',status:'Awaiting payment'},data:{paymentStatus:'Paid',paymentReference:order.payment+':'+ref,paidAt:new Date(),status:'Pending'}});if(changed.count)await orderEmail({...order,status:'Pending'},'Payment verified');return (await db.order.findUnique({where:{id}}))!.paymentStatus;}
 if(terminal){await db.$transaction(async tx=>{const changed=await tx.order.updateMany({where:{id,paymentStatus:'Unpaid',status:'Awaiting payment'},data:{paymentStatus:'Failed',status:'Cancelled'}});if(changed.count){const items=await tx.orderItem.findMany({where:{orderId:id}});for(const i of items)await tx.variant.update({where:{productId_size:{productId:i.productId,size:i.size}},data:{stock:{increment:i.qty}}});}});return (await db.order.findUnique({where:{id}}))!.paymentStatus;}
 return 'Unpaid';}
