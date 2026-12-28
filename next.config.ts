
import type {NextConfig} from 'next';

const storageUrl = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL) : null;

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    '/*': ['./supabase/prod-ca-2021.crt'],
  },
  images: {
    remotePatterns: [
      ...(storageUrl ? [new URL('/storage/v1/object/public/cyberhive-media/**', storageUrl)] : []),
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'drive.google.com',
        port: '',
        pathname: '/**',
      }
    ],
  },
};

export default nextConfig;

    
