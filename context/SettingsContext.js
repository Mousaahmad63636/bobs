import React, { createContext, useContext, useState, useEffect } from 'react';

const SettingsContext = createContext();

const DEFAULT_SETTINGS = {
  phoneNumber: '96100000000',
  currencySymbol: 'LBP',
  deliveryFee: 0,
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    // Return default values if context is not available
    return DEFAULT_SETTINGS;
  }
  return context;
};

export const SettingsProvider = ({ children, settings: initialSettings }) => {
  const [settings, setSettings] = useState({
    phoneNumber: initialSettings?.phoneNumber || DEFAULT_SETTINGS.phoneNumber,
    currencySymbol: initialSettings?.currencySymbol || DEFAULT_SETTINGS.currencySymbol,
    deliveryFee: initialSettings?.deliveryFee ?? DEFAULT_SETTINGS.deliveryFee,
  });

  // Fetch fresh settings from API on client-side
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch('/api/settings');
        if (response.ok) {
          const data = await response.json();
          setSettings({
            phoneNumber: data.phoneNumber || DEFAULT_SETTINGS.phoneNumber,
            currencySymbol: data.currencySymbol || DEFAULT_SETTINGS.currencySymbol,
            deliveryFee: data.deliveryFee ?? DEFAULT_SETTINGS.deliveryFee,
          });
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      }
    };

    fetchSettings();
  }, []);

  return (
    <SettingsContext.Provider value={settings}>
      {children}
    </SettingsContext.Provider>
  );
};

export default SettingsContext;
