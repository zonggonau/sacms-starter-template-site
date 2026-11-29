import path from "node:path";
import type { NextConfig } from "next";

// No image remotePatterns here on purpose: media is rendered with a plain <img>
// so the starter works with any SaCMS storage host without config changes.
const nextConfig: NextConfig = {
  reactStrictMode: true,
  // React Compiler (stable in Next 16): memoizes components automatically, so
  // the code needs no hand-written useMemo / useCallback. Needs
  // babel-plugin-react-compiler (devDependency).
  reactCompiler: true,
  // Statically typed <Link href>: a typo in an internal route fails the
  // typecheck. CMS-provided hrefs are cast once in components/sacms.
  typedRoutes: true,
  // Do not advertise the framework in every response.
  poweredByHeader: false,
  // Keep Turbopack inside this folder. When the starter lives inside another
  // project, Next otherwise picks up that project's root and its files.
  turbopack: { root: path.resolve(process.cwd()) },
};

export default nextConfig;
