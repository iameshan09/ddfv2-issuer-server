export function pickProperties<T extends object, K extends keyof T>(
  obj: T,
  props: K[],
): Pick<T, K> {
  const result = {} as Pick<T, K>;
  props.forEach((prop) => {
    if (prop in obj) {
      result[prop] = obj[prop];
    }
  });
  return result;
}
