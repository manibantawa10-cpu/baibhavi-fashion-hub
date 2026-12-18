import type { Metadata } from 'next';
import PasswordForm from '../PasswordForm';
import '../account.css';
export const metadata: Metadata = { title: 'Forgot password', robots: { index: false, follow: false }, referrer: 'no-referrer' };
export default function Page() { return <PasswordForm mode="request" />; }
