import {enabled} from '../../../../lib/payment';
export async function GET(){return Response.json(['COD','eSewa','Khalti'].filter(enabled));}
