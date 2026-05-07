export const formatPhone = (phone: string) => {
  if (!phone) return "";

  // 08 → 628
  if (phone.startsWith("08")) {
    return "62" + phone.slice(1);
  }

  return phone;
};