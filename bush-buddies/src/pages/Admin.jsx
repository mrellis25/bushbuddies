import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Tabs from '../components/ui/Tabs';
import MemberManager from '../components/admin/MemberManager';
import CheckInModeration from '../components/admin/CheckInModeration';
import SiteSettings from '../components/admin/SiteSettings';
import ZoneManager from '../components/admin/ZoneManager';

export default function Admin() {
  const { isAdmin } = useAuth();
  const [tab, setTab] = useState('members');
  const tabs = [
    { id: 'members', label: 'Members & Applications', view: <MemberManager /> },
    { id: 'checkins', label: 'Active Check-Ins', view: <CheckInModeration /> },
    { id: 'zones', label: 'Map Zones', view: <ZoneManager /> },
    ...(isAdmin ? [{ id: 'settings', label: 'Site Settings', view: <SiteSettings /> }] : []),
  ];

  return (
    <>
      <h1 className="mb-4 text-3xl">Admin</h1>
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      {tabs.find((t) => t.id === tab)?.view}
    </>
  );
}
