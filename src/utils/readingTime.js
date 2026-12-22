export function calculateReadingTime(content) {
  if (!content || typeof content !== 'string') {
    return { minutes: 1, words: 0, text: '1 min read' };
  }

  const wordsPerMinute = 200;

  const imageCount = (content.match(/!\[.*?\]\(.*?\)/g) || []).length;
  const codeBlockCount = (content.match(/```[\s\S]*?```/g) || []).length;

  // Code blocks go first, and a tag must start with a letter and close on
  // its own line: a bare "<" in math or code (w_{<i}) used to swallow
  // everything up to the next ">" in the post.
  const cleanText = content
    .replace(/```[\s\S]*?```/g, ' ')
    // Math is read, not counted: \frac and \text aren't words.
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$\n]+\$/g, ' ')
    .replace(/<\/?[a-zA-Z][^>\n]*>/g, '')
    .replace(/!\[.*?\]\(.*?\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/#{1,6}\s/g, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^\s*[-*+]\s/gm, '')
    .replace(/^\s*\d+\.\s/gm, '')
    .replace(/\n+/g, ' ')
    .trim();

  const koreanChars = (cleanText.match(/[가-힣]/g) || []).length;
  const englishWords = (cleanText.match(/[a-zA-Z]+/g) || []).length;
  const numbers = (cleanText.match(/\d+/g) || []).length;

  const textWords = koreanChars * 0.5 + englishWords + numbers;
  const imageTime = imageCount * 0.25;
  const codeTime = codeBlockCount * 0.5;

  const totalMinutes = textWords / wordsPerMinute + imageTime + codeTime;
  const minutes = Math.max(1, Math.ceil(totalMinutes));

  return {
    minutes,
    words: Math.round(textWords),
    text: `${minutes} min read`,
  };
}
