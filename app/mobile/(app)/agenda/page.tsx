import { redirect } from 'next/navigation';

export default function MobileAgendaRedirect() {
  redirect('/mobile/dashboard');
}
