import {db} from '../../../../lib/db';
import {sameOrigin} from '../../../../lib/customer';
export async function POST(req:Request){
 if(!sameOrigin(req))return Response.json({error:'Invalid origin'},{status:403});
 try{const b=await req.json();
 if(b.action==='delete'){
 if(!Number.isInteger(b.id))throw Error('Invalid size ID');
 await db.$transaction(async tx=>{
 await tx.$queryRaw`SELECT id FROM "Variant" WHERE id = ${b.id} FOR UPDATE`;
 const v=await tx.variant.findUniqueOrThrow({where:{id:b.id}});
 if(v.stock!==0)throw Error('Only zero-stock sizes can be deleted');
 if(await tx.orderItem.count({where:{productId:v.productId,size:v.size}}))throw Error('This size has order history and must be retained');
 if(await tx.returnRequest.count({where:{replacementSize:v.size,item:{productId:v.productId}}}))throw Error('This size has exchange history and must be retained');
 const result=await tx.variant.deleteMany({where:{id:v.id,stock:0}});
 if(!result.count)throw Error('Stock changed; retry');
 });
 }else{
 const size=typeof b.size==='string'?b.size.trim().toUpperCase():'';
 if(!Number.isInteger(b.productId)||!size||size.length>20||!Number.isInteger(b.stock)||b.stock<0||b.stock>100000)throw Error('Invalid size or stock');
 await db.$transaction(async tx=>{await tx.product.findUniqueOrThrow({where:{id:b.productId}});await tx.variant.create({data:{productId:b.productId,size,stock:b.stock}})});
 }return Response.json({ok:true});
 }catch(e){return Response.json({error:e instanceof Error?e.message:'Unable to save size'},{status:400})}
}
