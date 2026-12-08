const nextConfig = {
  distDir: process.env.BROWSER_TEST === "true" ? ".next-browser" : ".next",
};

export default nextConfig;
