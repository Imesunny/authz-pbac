const addPrefix = (meta: {}) =>
  Object.entries(meta).reduce(
    (result, [key, value]) => ({ ...result, [`x-amz-meta-${key}`]: value }),
    {}
  );
export default addPrefix;
