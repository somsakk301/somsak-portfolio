const translatedElements = [
  ['data-en', 'textContent'],
  ['data-en-label', 'aria-label'],
  ['data-en-alt', 'alt']
].flatMap(([source, target]) => Array.from(document.querySelectorAll(`[${source}]`), element => ({
  element,
  target,
  thai: target === 'textContent' ? element.textContent : element.getAttribute(target),
  english: element.getAttribute(source)
})));

const languageButtons = document.querySelectorAll('[data-language]');

function setLanguage(language) {
  document.documentElement.lang = language;
  translatedElements.forEach(({ element, target, thai, english }) => {
    const value = language === 'en' ? english : thai;
    if (target === 'textContent') element.textContent = value;
    else element.setAttribute(target, value);
  });
  languageButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  });
  document.dispatchEvent(new Event('portfolio-language-change'));
}

languageButtons.forEach(button => {
  button.addEventListener('click', () => {
    const language = button.dataset.language;
    setLanguage(language);
    try {
      localStorage.setItem('portfolio-language', language);
    } catch {
      // Language switching also works when storage is unavailable.
    }
  });
});

let initialLanguage = 'th';
try {
  if (localStorage.getItem('portfolio-language') === 'en') initialLanguage = 'en';
} catch {
  // The page defaults to Thai.
}
setLanguage(initialLanguage);
