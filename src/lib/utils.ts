export function cn(...inputs) {
  return inputs
    .filter(Boolean)
    .flat()
    .reduce((acc, curr) => {
      if (typeof curr === 'string') {
        acc.push(...curr.split(' ').filter(Boolean));
      } else if (typeof curr === 'object' && curr !== null) {
        Object.entries(curr).forEach(([key, value]) => {
          if (value) acc.push(key);
        });
      }
      return acc;
    }, [])
    .join(' ');
}