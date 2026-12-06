const input = "[7] [*5] [1->9] [/3] [oct] [0->5] [9] [*9] [bksp]";
const testInput = "[9] [*9] [/2] [1->9] [oct] [bksp]";

const multiplty = (item) => item.match(/^\[\*(\d)\]$/);
const replace = (item) => item.match(/^\[(\d)\->(\d)\]$/);
const divide = (item) => item.match(/^\[\/(\d)\]$/);
const octal = (item) => /^\[oct\]$/.test(item);
const append = (item) => item.match(/^\[(\d)\]$/);
const bksp = (item) => /^\[bksp\]$/.test(item);

const program = {
  mult: (multiplier) => (value) => value * Number(multiplier),
  rep:
    ([val, replace]) =>
    (value) =>
      Number(
        value
          .toString()
          .split("")
          .map((v) => (v === val ? replace : v))
          .join(""),
      ),
  div: (divider) => (value) => Math.floor(value / Number(divider)),
  oct: () => (value) => Number(value.toString(8)),
  app: (appender) => (value) => Number(`${value}${appender}`),
  bksp: () => (value) =>
    isNaN(Number(value.toString().slice(0, value.toString().length - 1)))
      ? 0
      : Number(value.toString().slice(0, value.toString().length - 1)),
};

const comp = (item) => {
  // regex each possible item and return program function
  if (multiplty(item))
    return program.mult(multiplty(item).slice(1).map(Number)[0]);
  if (replace(item))
    return program.rep([replace(item).slice(1)[0], replace(item).slice(1)[1]]);
  if (octal(item)) return program.oct();
  if (divide(item)) return program.div(divide(item).slice(1)[0]);
  if (append(item)) return program.app(append(item).slice(1).map(Number)[0]);
  if (bksp(item)) return program.bksp();
};

const compute = (input) => {
  const values = input.split(/\s+/);

  const numbers = { 0: [] };

  for (const item of values) {
    const value = comp(item)(0);

    if (value && !numbers[value]) numbers[value] = `${item}`;

    for (const it of values) {
      const val = comp(it)(value);

      if (val && !numbers[val]) numbers[val] = `${item} ${it}`;

      for (const i of values) {
        const v = comp(i)(val);

        if (v && !numbers[v]) numbers[v] = `${item} ${it} ${i}`;
      }
    }
  }

  return Object.keys(numbers).reduce((acc, curr) => acc + Number(curr), 0);
};

console.log({ result: compute(testInput) });
console.log({ result: compute(input) });

const compute2 = (
  slice = input.split(/\s+/).length,
  value = 0,
  item = "",
  numbers = {},
) => {
  const values = input.split(/\s+/).slice(0, slice);

  for (const it of values) {
    const val = comp(it)(value);
    const pattern = `${item} ${it}`.trim();

    if (val.toString().length < 5 && !numbers[val]) numbers[val] = `${pattern}`;

    return compute2(slice - 1, val, pattern, numbers);
  }

  return numbers;
};

console.log({ result: compute2() });
