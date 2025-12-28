export const optionValidator = (target, options) => {
  for (let e of target) {
    if (!options.includes(e)) {
      console.log(e);
      return false;
    }
  }
  return true;
}