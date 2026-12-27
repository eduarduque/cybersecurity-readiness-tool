export const WEEKLY_TIPS = [
  "Turn on two-factor authentication for your email and banking accounts. It stops most account takeovers even if your password leaks.",
  "Use a password manager and give every site a unique password. Reusing passwords is how one breach becomes many.",
  "Back up important files regularly and test a restore once in a while. Backups are your best recovery tool after ransomware or device loss.",
  "Turn on automatic updates on phones and laptops. Many attacks use known bugs that updates already fix.",
  "Slow down on links and attachments. Check the sender and the address before you click.",
];

export function tipForWeek(date = new Date()): string {
  const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1);
  const week = Math.floor((date.getTime() - yearStart) / (7 * 24 * 60 * 60 * 1000));
  return WEEKLY_TIPS[week % WEEKLY_TIPS.length];
}
