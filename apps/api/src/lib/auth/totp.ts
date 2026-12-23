import { randomBytes, createHash } from "node:crypto";
import { TOTP, NobleCryptoPlugin, ScureBase32Plugin } from "otplib";
import QRCode from "qrcode";

const ISSUER = "Bardahab Mining Corporation";

function makeTotp(secret?: string): TOTP {
  return new TOTP({
    issuer: ISSUER,
    crypto: new NobleCryptoPlugin(),
    base32: new ScureBase32Plugin(),
    secret,
  });
}

export function generateTotpSecret(): string {
  return makeTotp().generateSecret();
}

export async function verifyTotpCode(secret: string, code: string): Promise<boolean> {
  try {
    const result = await makeTotp(secret).verify(code, { epochTolerance: 30 });
    return result.valid;
  } catch {
    return false;
  }
}

export async function totpQrCodeDataUrl(secret: string, email: string): Promise<string> {
  const uri = makeTotp(secret).toURI({ label: email, issuer: ISSUER, secret });
  return QRCode.toDataURL(uri);
}

/** 10 single-use recovery codes (design doc §6). Returned once, in plaintext. */
export function generateRecoveryCodes(count = 10): string[] {
  return Array.from({ length: count }, () => randomBytes(5).toString("hex"));
}

export function hashRecoveryCode(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}
