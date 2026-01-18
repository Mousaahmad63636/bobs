import { getSettings, updateSettings } from '../../services/settingsService';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const settings = await getSettings();
      return res.status(200).json(settings);
    }
    
    if (req.method === 'PUT' || req.method === 'POST') {
      const { phoneNumber, currencySymbol, restaurantName, restaurantDescription, deliveryFee } = req.body;
      
      const updateData = {};
      if (phoneNumber !== undefined) updateData.phoneNumber = phoneNumber;
      if (currencySymbol !== undefined) updateData.currencySymbol = currencySymbol;
      if (restaurantName !== undefined) updateData.restaurantName = restaurantName;
      if (restaurantDescription !== undefined) updateData.restaurantDescription = restaurantDescription;
      if (deliveryFee !== undefined) updateData.deliveryFee = deliveryFee;
      
      const result = await updateSettings(updateData);
      return res.status(200).json(result);
    }
    
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Settings API error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
