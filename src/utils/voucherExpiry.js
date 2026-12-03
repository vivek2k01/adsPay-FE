/**
 * Format remaining validity time for a voucher (e.g., "2d 14h", "4h 12m", "Expired").
 */
export function getExpiryStatus(expiresAt, nowMs = Date.now()) {
  const ts = new Date(expiresAt).getTime();
  if (Number.isNaN(ts)) {
    return { expired: false, urgent: false, remainingText: 'Limited validity', exactText: '' };
  }

  const diffMs = ts - nowMs;
  const exactText = new Date(ts).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });

  if (diffMs <= 0) {
    return { expired: true, urgent: true, remainingText: 'Expired', exactText };
  }

  const totalMins = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMins / (60 * 24));
  const hours = Math.floor((totalMins % (60 * 24)) / 60);
  const mins = totalMins % 60;

  let remainingText;
  if (days >= 1) {
    remainingText = `Expires in ${days}d ${hours}h`;
  } else if (hours >= 1) {
    remainingText = `Expires in ${hours}h ${mins}m`;
  } else {
    const secs = Math.max(0, Math.floor((diffMs % 60000) / 1000));
    remainingText = mins > 0 ? `Expires in ${mins}m ${secs}s` : `Expires in ${secs}s`;
  }

  return {
    expired: false,
    urgent: diffMs < 24 * 3600 * 1000,
    remainingText,
    exactText,
  };
}
