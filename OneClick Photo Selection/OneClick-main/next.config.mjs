const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "15mb",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "127.0.0.1",
      },
      {
        protocol: "https",
        hostname: "photoadmin.oneclickalbum.in",
      },
    ],
  },

  // External packages configuration at top level
  serverExternalPackages: ["@imgly/background-removal-node", "nodemailer"],
}

export default nextConfig
