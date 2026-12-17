import type { Metadata } from 'next';
import { buildAlternates } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with the TechNova AI editorial team for product reviews, partnerships, corrections, or general inquiries.',
  alternates: buildAlternates('/contact'),
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
