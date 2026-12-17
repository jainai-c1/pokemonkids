import { NextResponse } from "next/server";

// Serves /.well-known/assetlinks.json for an Android APK / Trusted Web Activity wrapper.
// Set these on your host and the APK opens without any browser bars:
//   ANDROID_PACKAGE_NAME          e.g. app.pokepals.clubhouse
//   ANDROID_SHA256_FINGERPRINT    e.g. AB:CD:EF:…  (comma-separate several if needed)
export const dynamic = "force-dynamic";

export async function GET() {
  const packageName = process.env.ANDROID_PACKAGE_NAME?.trim();
  const fingerprints = (process.env.ANDROID_SHA256_FINGERPRINT || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  if (!packageName || fingerprints.length === 0) {
    return NextResponse.json([], { headers: { "Cache-Control": "public, max-age=300" } });
  }

  return NextResponse.json(
    [
      {
        relation: ["delegate_permission/common.handle_all_urls"],
        target: {
          namespace: "android_app",
          package_name: packageName,
          sha256_cert_fingerprints: fingerprints,
        },
      },
    ],
    { headers: { "Cache-Control": "public, max-age=300" } }
  );
}
