import {verifyPayment} from '../../../../lib/payment';
export async function GET(req:Request){const id=new URL(req.url).searchParams.get('order')||'';let result='pending';try{const status=await verifyPayment(id);result=status==='Paid'?'paid':status==='Failed'?'failed':'pending';}catch{}return Response.redirect(new URL('/?paymentResult='+result,process.env.APP_URL||'http://localhost:3000'),303);}
