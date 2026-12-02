import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

// Static export for GitHub Pages (demo). Data is stored in the visitor's browser.
const nextConfig: NextConfig = {
  output: 'export',
  basePath: '/fatora-invoice-tracker',
  trailingSlash: true,
  images: {unoptimized: true}
};

export default withNextIntl(nextConfig);
