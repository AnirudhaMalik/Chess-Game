export function uniqueIdGenerator(len: number) {
  const options = "qpzm26wjfghrcuwenn2t6yeudnfdjkhiuadgijkdljbjkewbaiu3ey473";
  const option = options.length;
  let ans = "";

  for (let i = 1; i < len; i++) {
    ans += options[Math.floor(Math.random() * option)];
  }
  return ans;
}
