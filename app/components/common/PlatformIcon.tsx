import {
  FaWhatsapp,
  FaInstagram,
  FaGlobe,
  FaFacebook,
  FaFacebookMessenger,
  FaSlack,
  FaTelegram,
  FaTwitter,
  FaSms,
  FaEnvelope,
} from 'react-icons/fa';
import { SiOpenai } from 'react-icons/si';
import React from 'react';

const iconMap: Record<string, React.ComponentType<{ size?: number; color?: string }>> = {
  whatsapp: FaWhatsapp,
  instagram: FaInstagram,
  web: FaGlobe,
  facebook: FaFacebook,
  messenger: FaFacebookMessenger,
  slack: FaSlack,
  telegram: FaTelegram,
  twitter: FaTwitter,
  sms: FaSms,
  email: FaEnvelope,
  openai: SiOpenai,
};

interface PlatformIconProps {
  platform: string;
  size?: number;
  color?: string;
  className?: string;
}

export const PlatformIcon: React.FC<PlatformIconProps> = ({ platform, size = 18, color = 'inherit', className }) => {
  const Icon = iconMap[platform?.toLowerCase()];
  if (!Icon) return null;
  return <Icon size={size} color={color} className={className} style={{ marginRight: 6, verticalAlign: 'middle' }} />;
}; 