import {getSettings} from '../../../lib/settings';
export const dynamic='force-dynamic';
export async function GET(){return Response.json(await getSettings(),{headers:{'Cache-Control':'no-store'}});}
