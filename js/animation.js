/**
 * Animation utilities
 */

export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

export function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

export function addRippleEffect(e, buttonElement) {
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  const rect = buttonElement.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ripple.style.width = ripple.style.height = size + 'px';
  ripple.style.left = '50%';
  ripple.style.top = '50%';
  ripple.style.marginLeft = -(size / 2) + 'px';
  ripple.style.marginTop = -(size / 2) + 'px';
  buttonElement.appendChild(ripple);
  setTimeout(() => ripple.remove(), 500);
}
