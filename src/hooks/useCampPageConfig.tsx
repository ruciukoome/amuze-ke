import { useState, useEffect } from 'react';
import { cmsService } from '@/services/cmsService';
import { defaultCampPageConfigs } from '@/utils/defaultCampConfigs';

export interface CampPageConfig {
  title: string;
  description: string;
  heroImage: string;
  duration: string;
  ageGroup: string;
  location: string;
  time: string;
  highlights: string[];
}

export const useCampPageConfig = (campType: string) => {
  const [config, setConfig] = useState<CampPageConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Add timestamp to prevent caching
        const data = await cmsService.getCampPageConfig(campType);
        
        if (data?.metadata?.pageConfig) {
          setConfig(data.metadata.pageConfig);
        } else {
          // Use default config if CMS data not found
          const defaultConfig = defaultCampPageConfigs[campType];
          setConfig(defaultConfig || null);
        }
      } catch (err) {
        console.error('Error fetching camp page config:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch config');
        // Fallback to default
        const defaultConfig = defaultCampPageConfigs[campType];
        setConfig(defaultConfig || null);
      } finally {
        setIsLoading(false);
      }
    };

    if (campType) {
      fetchConfig();
    }
  }, [campType]);

  // Add refresh function that can be called externally
  const refresh = () => {
    if (campType) {
      setConfig(null);
      setIsLoading(true);
    }
  };

  return { config, isLoading, error };
};
