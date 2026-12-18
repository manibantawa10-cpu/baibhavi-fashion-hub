import {sameOrigin} from '../../../lib/origin';
import {getSettings} from '../../../lib/settings';
import {enabled,startPayment} from '../../../lib/payment';
import {orderEmail} from '../../../lib/email';
import {currentCustomer} from '../../../lib/customer';
import {discountFor} from '../../../lib/discount';
import {db} from '../../../lib/db';

export async function POST(req:Request){
 try {
 if(!sameOrigin(req))return Response.json({error:'Invalid origin'},{status:403});const customer=await currentCustomer();const b=await req.json();const fields=['name','email','phone','province','district','city','ward','address'] as const;
 if(fields.some(k=>typeof b[k]!=='string'||!b[k].trim()||b[k].length>500)||!enabled(b.payment)||!['Kathmandu Valley','Outside Kathmandu Valley'].includes(b.zone)||!Array.isArray(b.items)||!b.items.length||b.items.length>100)return Response.json({error:'Invalid checkout details'},{status:400});
 const items: {
  productId: number;
  name: string;
  size: string;
  qty: number;
  price: number;
}[] = [];for(const i of b.items){const p=Number.isInteger(i.id)?await db.product.findFirst({where:{id:i.id,active:true}}):null;if(!p||(typeof i.size!=='string'||!i.size||i.size.length>20)||!Number.isInteger(i.qty)||i.qty<1||i.qty>100)return Response.json({error:'Invalid item'},{status:400});items.push({productId:p.id,name:p.color?`${p.name} (${p.color})`:p.name,size:i.size,qty:i.qty,price:p.price});}
 const settings=await getSettings();const subtotal=items.reduce((s,i)=>s+i.qty*i.price,0),shipping=b.zone==='Kathmandu Valley'?settings.valleyRate:settings.outsideRate;if(b.shipping!==undefined&&b.shipping!==shipping)return Response.json({error:'Delivery rate changed. Refresh the page and try again.'},{status:409});
 const order=await db.$transaction(async tx=>{const couponCode=typeof b.coupon==='string'?b.coupon.trim().toUpperCase():'';const coupon=couponCode?await tx.coupon.findUnique({where:{code:couponCode}}):null;const discount=couponCode?discountFor(coupon,subtotal):0;if(discount<0)throw Error('INVALID_COUPON');for(const i of items){const r=await tx.variant.updateMany({where:{productId:i.productId,size:i.size,stock:{gte:i.qty}},data:{stock:{decrement:i.qty}}});if(!r.count)throw new Error('OUT_OF_STOCK');}return tx.order.create({data:{customerId:customer?.id,name:b.name,email:customer?.email||b.email,phone:b.phone,province:b.province,district:b.district,city:b.city,ward:b.ward,address:b.address,notes:typeof b.notes==='string'?b.notes.slice(0,1000):'',zone:b.zone,payment:b.payment,status:b.payment==='COD'?'Pending':'Awaiting payment',subtotal,shipping,discount,couponCode:couponCode||null,total:subtotal+shipping-discount,items:{create:items}}});});
 if(order.payment==='COD'){await orderEmail(order,'Order received');return Response.json({id:order.id,total:order.total,name:order.name},{status:201});}
 try{return Response.json({id:order.id,total:order.total,name:order.name,...await startPayment(order)},{status:201});}catch{ return Response.json({id:order.id,paymentPending:true},{status:201});}
 }catch(e){if(e instanceof Error&&e.message==='INVALID_COUPON')return Response.json({error:'Coupon invalid or minimum purchase not met'},{status:400});if(e instanceof Error&&e.message==='OUT_OF_STOCK')return Response.json({error:'One or more sizes are out of stock'},{status:409});console.error(e);return Response.json({error:'Unable to save order. Check database configuration.'},{status:500});}
}
