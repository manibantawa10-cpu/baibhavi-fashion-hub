import {db} from '../../../../lib/db';
import {sameOrigin} from '../../../../lib/customer';
export async function POST(req:Request){if(!sameOrigin(req))return Response.json({error:'Invalid origin'},{status:403});try{const b=await req.json();if(b.action==='delete'){
if(!['category','brand'].includes(b.kind)||!Number.isInteger(b.id)||b.id<1)throw Error('Invalid selection');
await db.$transaction(async tx=>{
if(b.kind==='category'){
const entry=await tx.category.findUniqueOrThrow({where:{id:b.id}});
if(await tx.category.count({where:{parentId:entry.id}}))throw Error('Move or delete subcategories first.');
if(await tx.product.count({where:{category:entry.name}}))throw Error('Reassign all products, including archived products, before deleting this category.');
await tx.category.delete({where:{id:entry.id}});
}else{
const entry=await tx.brand.findUniqueOrThrow({where:{id:b.id}});
if(await tx.product.count({where:{brand:entry.name}}))throw Error('Reassign all products, including archived products, before deleting this brand.');
await tx.brand.delete({where:{id:entry.id}});
}
},{isolationLevel:'Serializable'});return Response.json({ok:true});}
const name=typeof b.name==='string'?b.name.trim():'';if(!name||name.length>100||!['category','brand'].includes(b.kind)||(b.id!==undefined&&!Number.isInteger(b.id)))throw Error('Invalid name');await db.$transaction(async tx=>{if(b.kind==='category'){const parentId=b.parentId??null;if(parentId!==null){if(!Number.isInteger(parentId)||parentId===b.id)throw Error('Invalid parent category');const parent=await tx.category.findUniqueOrThrow({where:{id:parentId}});if(parent.parentId!==null)throw Error('Only one subcategory level is supported');if(b.id&&await tx.category.count({where:{parentId:b.id}}))throw Error('Move child categories first');}if(b.id){const old=await tx.category.findUniqueOrThrow({where:{id:b.id}});await tx.category.update({where:{id:b.id},data:{name,parentId}});await tx.product.updateMany({where:{category:old.name},data:{category:name}});}else await tx.category.create({data:{name,parentId}});}else{if(b.id){const old=await tx.brand.findUniqueOrThrow({where:{id:b.id}});await tx.brand.update({where:{id:b.id},data:{name}});await tx.product.updateMany({where:{brand:old.name},data:{brand:name}});}else await tx.brand.create({data:{name}});}},{isolationLevel:'Serializable'});return Response.json({ok:true});}catch(e){return Response.json({error:e instanceof Error?e.message:'Unable to save category or brand'},{status:400})}}
