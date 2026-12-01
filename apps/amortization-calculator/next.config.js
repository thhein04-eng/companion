//@ts-check

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    'shared-calculations',
    'shared-data-access',
    'shared-ui',
    'shared-i18n',
    'amortization-calculations',
    'amortization-ui',
    'deal-analyzer-calculations',
    'deal-analyzer-ui',
    '@companion/charts',
  ],
};

module.exports = nextConfig;
