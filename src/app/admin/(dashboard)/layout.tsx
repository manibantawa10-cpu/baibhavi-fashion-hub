import {getSettings} from "../../../lib/settings";
import Sidebar from '../Sidebar';
import '../admin.css';
export default async function Layout({children}:{children:React.ReactNode}){const {content}=await getSettings();return <main className="admin-shell"><Sidebar logo={content.logo}/><div className="admin-body">{children}</div></main>}
