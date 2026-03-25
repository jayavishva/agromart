function buildUpiPayload({ upiId, payeeName, amount, note }) {
  const pa = encodeURIComponent(upiId);
  const pn = encodeURIComponent(payeeName || "Seller");
  const am = encodeURIComponent(String(amount ?? ""));
  const tn = encodeURIComponent(note || "");
  return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&cu=INR&tn=${tn}`;
}

module.exports = { buildUpiPayload };

