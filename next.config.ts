/** @type {import('next').NextConfig} */
const nextConfig = {
  // 보안 헤더. CSP는 유튜브 임베드·외부 썸네일과 충돌할 수 있어 단계적으로 도입한다.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=()',
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      // 유튜브 섬네일
      {
        protocol: 'https',
        hostname: 'img.youtube.com',
        port: '',
        pathname: '/vi/**',
      },
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
        port: '',
        pathname: '/vi/**',
      },

      // 스포티파이 섬네일
      {
        protocol: 'https',
        hostname: 'i.scdn.co',
        port: '',
        pathname: '/image/**',
      },

      // VocaDB 앨범 커버
      {
        protocol: 'https',
        hostname: 'static.vocadb.net',
        port: '',
        pathname: '/img/**',
      },

      // 구글 계정
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
        pathname: '/a/**',
      },

      // 네이버 계정
      {
        protocol: 'https',
        hostname: 'phinf.pstatic.net',
        port: '',
        pathname: '/contact/**',
      },
    ],
  },
};

export default nextConfig;
