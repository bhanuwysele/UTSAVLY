import React from 'react';
import { ServicesPage } from './ServicesPage';

/**
 * Preserves /explore route compatibility by rendering the unified
 * Explore Services discovery experience without duplicating UI or logic.
 */
export const ExplorePage: React.FC<{ servicesDirectoryMode?: boolean }> = () => {
  return <ServicesPage />;
};
