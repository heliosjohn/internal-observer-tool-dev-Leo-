import { Injectable, OnModuleInit } from "@nestjs/common";
import * as crypto from "crypto";

const ALGO = "aes-256-gcm";
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

@Injectable()
export class AmountCryptoService implements OnModuleInit {
  private key!: Buffer;

  onModuleInit() {
    const raw = process.env.AMOUNT_ENCRYPTION_KEY;
    if (!raw || raw.length < 8) {
      throw new Error(
        "AMOUNT_ENCRYPTION_KEY must be set (use 64-char hex or any long secret; sha256 is applied if not hex).",
      );
    }
    if (/^[0-9a-fA-F]{64}$/.test(raw)) {
      this.key = Buffer.from(raw, "hex");
    } else {
      this.key = crypto.createHash("sha256").update(raw).digest();
    }
    if (this.key.length !== 32) {
      throw new Error("AMOUNT_ENCRYPTION_KEY must resolve to 32 bytes");
    }
  }

  encryptDecimal(plain: string): string {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGO, this.key, iv);
    const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([iv, tag, enc]).toString("base64");
  }

  decryptToDecimal(b64: string): string {
    const buf = Buffer.from(b64, "base64");
    const iv = buf.subarray(0, IV_LENGTH);
    const tag = buf.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
    const data = buf.subarray(IV_LENGTH + TAG_LENGTH);
    const decipher = crypto.createDecipheriv(ALGO, this.key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString(
      "utf8",
    );
  }
}
