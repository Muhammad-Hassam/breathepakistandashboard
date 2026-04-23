/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "breatheconferenceagenda.dawn.com",
        pathname: "*"
      }
    ]
  }
};

export default nextConfig;
