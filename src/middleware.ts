import {NextRequest,NextResponse} from 'next/server';
import {sameOrigin} from './lib/origin';
export function middleware(req:NextRequest){
 if(!['GET','HEAD','OPTIONS'].includes(req.method)&&!sameOrigin(req))return new NextResponse('Invalid origin',{status:403});
 const user=process.env.ADMIN_USER,password=process.env.ADMIN_PASSWORD;
 if(!user||!password||password.length<12)return new NextResponse('Configure ADMIN_USER and ADMIN_PASSWORD (12+ characters) in .env',{status:503});
 let credentials='';try{const header=req.headers.get('authorization')||'';if(header.startsWith('Basic '))credentials=atob(header.slice(6));}catch{}
 if(credentials!==`${user}:${password}`)return new NextResponse('Admin login required',{status:401,headers:{'WWW-Authenticate':'Basic realm="Baibhavi Admin"','Cache-Control':'no-store'}});
 const response=NextResponse.next();response.headers.set('Cache-Control','no-store');return response;
}
export const config={matcher:['/admin/:path*','/api/admin/:path*']};
