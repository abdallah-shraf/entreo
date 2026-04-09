import React from 'react';
import { useSettings } from '../context/SettingsContext';
import UpgradePlan from '../pages/UpgradePlan';

/**
 * ModuleGuard — Wraps a page component and checks if the required module is active.
 * If the module is not in the user's subscription, shows the UpgradePlan page instead.
 * Usage: <ModuleGuard module="hr"><HR /></ModuleGuard>
 */
export default function ModuleGuard({ module, children }) {
  const { isModuleActive } = useSettings();

  if (module && !isModuleActive(module)) {
    return <UpgradePlan />;
  }

  return children;
}
