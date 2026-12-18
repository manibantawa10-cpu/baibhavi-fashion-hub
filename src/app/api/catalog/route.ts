import {db} from '../../../lib/db';
export const dynamic='force-dynamic';
export async function GET(){const products=await db.product.findMany({where:{active:true},orderBy:{id:'asc'}});const categories=await db.category.findMany({include:{parent:true}});const variants=await db.variant.findMany({where:{productId:{in:products.map(p=>p.id)}}});return Response.json(products.map(p=>({...p,parentCategory:categories.find(c=>c.name===p.category)?.parent?.name||null,variants:variants.filter(v=>v.productId===p.id).map(v=>({size:v.size,stock:v.stock}))})));}
