import { createRecord, listRecords, updateRecord, type StoredRecord } from "./store";

type Account = StoredRecord & {
  name: string;
  email: string;
  phone: string;
  service: string;
  googleId?: string;
  appleId?: string;
};

export type SocialProvider = "google" | "apple";

export async function findOrCreateSocialAccount({
  provider,
  providerId,
  email,
  name,
}: {
  provider: SocialProvider;
  providerId: string;
  email: string;
  name: string;
}) {
  const accounts = await listRecords<Account>("accounts");
  const providerField = provider === "google" ? "googleId" : "appleId";
  const normalizedEmail = email.toLowerCase();

  let account = accounts.find((item) => item.email.toLowerCase() === normalizedEmail);
  if (!account) {
    account = await createRecord<Omit<Account, keyof StoredRecord>>("accounts", {
      name: name || email.split("@")[0],
      email: normalizedEmail,
      phone: "",
      service: "",
      [providerField]: providerId,
    });
  } else if (!account[providerField]) {
    const updated = await updateRecord<Account>("accounts", account.id, {
      [providerField]: providerId,
    });
    if (updated) account = updated;
  }
  if (!account) throw new Error("Unable to create or find the account.");
  return account;
}
