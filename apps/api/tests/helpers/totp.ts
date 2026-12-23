import { TOTP, NobleCryptoPlugin, ScureBase32Plugin } from "otplib";

export async function generateTotpCode(secret: string): Promise<string> {
  const totp = new TOTP({
    issuer: "Bardahab Mining Corporation",
    crypto: new NobleCryptoPlugin(),
    base32: new ScureBase32Plugin(),
    secret,
  });
  return totp.generate();
}
