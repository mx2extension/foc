/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },

  experimental: {
    serverComponentsExternalPackages: [
      '@napi-rs/canvas',
      'pdfjs-dist',
    ],

    outputFileTracingIncludes: {
      '/api/toolkit/download': [
        './node_modules/@napi-rs/canvas/**/*',
        './node_modules/@napi-rs/canvas-linux-x64-gnu/**/*',
        './node_modules/pdfjs-dist/package.json',
        './node_modules/pdfjs-dist/legacy/build/*.mjs',
      ],
    },
  },
}

export default nextConfig;