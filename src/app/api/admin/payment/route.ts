import {sameOrigin} from '../../../../lib/origin';
import {verifyPayment} from '../../../../lib/payment';
export async function POST(req:Request){try{if(!sameOrigin(req))return Response.json({error:'Invalid origin'},{status:403});const {id}=await req.json();return Response.json({status:await verifyPayment(id)});}catch{return Response.json({error:'Unable to verify payment. Check gateway configuration and merchant dashboard.'},{status:400});}}
