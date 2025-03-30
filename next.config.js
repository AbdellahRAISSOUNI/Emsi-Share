/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  images: {
    domains: [
      // Add your Supabase project URL domain
      "uvaramdylksmtssmwcza.supabase.co"
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

module.exports = nextConfig; 