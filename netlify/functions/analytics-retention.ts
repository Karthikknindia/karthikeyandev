import { pruneRecords } from "../../lib/analytics-storage";

export default async function handler() {
  const deleted = await pruneRecords();
  console.info(`Analytics retention: removed ${deleted} expired records.`);
}

export const config = { schedule: "0 3 * * *" };
