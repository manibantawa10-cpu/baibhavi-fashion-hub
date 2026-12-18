import nodemailer from 'nodemailer';
export async function orderEmail(order:{id:string;email:string;total:number;status:string;payment:string},event:string){
 const {SMTP_HOST,SMTP_USER,SMTP_PASSWORD,SMTP_FROM}=process.env;
 if(!SMTP_HOST||!SMTP_USER||!SMTP_PASSWORD||!SMTP_FROM||!order.email)return;
 try{const port=Number(process.env.SMTP_PORT||587);const transport=nodemailer.createTransport({host:SMTP_HOST,port,secure:port===465,requireTLS:port!==465,auth:{user:SMTP_USER,pass:SMTP_PASSWORD},connectionTimeout:5000,greetingTimeout:5000,socketTimeout:8000});await transport.sendMail({from:SMTP_FROM,to:order.email,subject:`Baibhavi Fashion Hub — ${event}`,text:`Order reference: ${order.id}\nTotal: NPR ${order.total}\nPayment method: ${order.payment}\nOrder status: ${order.status}\nThank you for shopping with Baibhavi Fashion Hub.`});}catch(e){console.error('Order email delivery failed',order.id);}
}
