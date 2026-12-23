function normalize(value: string): string {
  return value.trim().toLocaleLowerCase("ru-RU").replace(/\s+/g, " ");
}

function isAtMostOneEditAway(left: string, right: string): boolean {
  const leftChars = Array.from(left);
  const rightChars = Array.from(right);
  if (Math.abs(leftChars.length - rightChars.length) > 1) return false;

  if (leftChars.length === rightChars.length) {
    const mismatches: number[] = [];
    for (let index = 0; index < leftChars.length; index += 1) {
      if (leftChars[index] !== rightChars[index]) mismatches.push(index);
    }
    if (mismatches.length <= 1) return true;
    return (
      mismatches.length === 2 &&
      mismatches[1] === mismatches[0] + 1 &&
      leftChars[mismatches[0]] === rightChars[mismatches[1]] &&
      leftChars[mismatches[1]] === rightChars[mismatches[0]]
    );
  }

  const shorter = leftChars.length < rightChars.length ? leftChars : rightChars;
  const longer = leftChars.length < rightChars.length ? rightChars : leftChars;
  let shortIndex = 0;
  let longIndex = 0;
  let skipped = false;
  while (shortIndex < shorter.length && longIndex < longer.length) {
    if (shorter[shortIndex] === longer[longIndex]) {
      shortIndex += 1;
      longIndex += 1;
      continue;
    }
    if (skipped) return false;
    skipped = true;
    longIndex += 1;
  }
  return true;
}

const MIN_FUZZY_QUERY_LENGTH = 5;

export function matchesEmployeeSearch(
  fullName: string,
  query: string,
): boolean {
  const normalizedName = normalize(fullName);
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return false;
  if (normalizedName.includes(normalizedQuery)) return true;
  // Short queries are only matched literally: at that length a single edit
  // would make almost any name a false positive.
  if (normalizedQuery.length < MIN_FUZZY_QUERY_LENGTH) return false;

  // One typo is a substitution, a missing/extra character, or two adjacent
  // characters swapped. Compare against whole words and their beginnings
  // instead of arbitrary substrings so unrelated names do not match.
  const candidates = new Set<string>();
  const words = normalizedName.split(/[\s-]+/).filter(Boolean);
  for (const word of words) {
    for (
      let length = normalizedQuery.length - 1;
      length <= normalizedQuery.length + 1;
      length += 1
    ) {
      if (length > 0 && length <= word.length)
        candidates.add(word.slice(0, length));
    }
  }
  for (
    let length = normalizedQuery.length - 1;
    length <= normalizedQuery.length + 1;
    length += 1
  ) {
    if (length > 0 && length <= normalizedName.length)
      candidates.add(normalizedName.slice(0, length));
  }
  return [...candidates].some((candidate) =>
    isAtMostOneEditAway(normalizedQuery, candidate),
  );
}
