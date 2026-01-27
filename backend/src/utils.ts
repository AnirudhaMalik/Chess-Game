export const uniqueIdGenerator = (len: number) => {
  const options = "dfghjklasdfghjklzxcvbnm09162634y47hsdfuihfahskjhfkladsh";
  const option = options.length;
  let ans = "";

  for (let i = 0; i < len; i++) {
    ans += options[Math.floor(Math.random() * option)];
  }
  return ans;
};
