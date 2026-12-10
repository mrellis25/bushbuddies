import { createContext, useContext } from 'react';
import { useDocument } from '../hooks/useFirestore';

const DEFAULTS = { requireApproval: true, discordInvite: '', announcement: '', announcementActive: false };
const SiteContext = createContext(DEFAULTS);
export const useSite = () => useContext(SiteContext);

export function SiteProvider({ children }) {
  const { data } = useDocument('siteConfig/settings');
  return <SiteContext.Provider value={{ ...DEFAULTS, ...data }}>{children}</SiteContext.Provider>;
}
