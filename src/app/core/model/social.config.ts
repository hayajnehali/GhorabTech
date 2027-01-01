export type SocialPlatform =
  | 'facebook'
  | 'instagram'
  | 'twitter'
  | 'linkedin'
  | 'youtube'
  | 'tiktok'
  | 'whatsapp';

export interface SocialLink {
  platform: SocialPlatform;
  url: string;
  icon: string;
}

// تُضاف هنا روابط الحسابات الحقيقية فقط، والأيقونات تظهر تلقائياً بكل الصفحات. مثال:
// { platform: 'facebook', url: 'https://facebook.com/...', icon: 'fab fa-facebook' },
export const SOCIAL_LINKS: SocialLink[] = [];

export const phoneNumber: string= '962781126031' 
export const email: string= 'info@giftshop.com' 