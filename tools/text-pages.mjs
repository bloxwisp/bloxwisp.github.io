// Content of the legal/info pages, English and Hebrew. Built into HTML by build-pages.mjs.
const EN_DATE = { date: '2026-11-25', dateText: '25 November 2026' };
const HE_DATE = { date: '2026-11-25', dateText: '25 בנובמבר 2026' };

export const TEXT_PAGES = [
  {
    lang: 'en', file: 'privacy.html', title: 'Privacy', crumb: 'Privacy', ...EN_DATE,
    desc: 'What the BloxWisp site does with your data: no accounts, no ads, no tracking and no cookies. What stays in your browser and when other services are used.',
    lead: 'BloxWisp is a list of Roblox games. This page says exactly what the site does with data, in plain words.',
    sections: [
      { id: 'does-not', h: 'What the site does not do', html: `<ul>
<li>No accounts, no sign-up, no email list.</li>
<li>No ads, no analytics, no tracking pixels (no Google Analytics, no Facebook pixel, nothing similar).</li>
<li>No cookies.</li>
<li>The fonts, scripts and game icons are served from this site itself, not from outside services.</li>
</ul>` },
      { id: 'stored', h: 'What is stored in your own browser', html: `<p>The site uses your browser's local storage (it never leaves your device) for:</p>
<ul>
<li>your language choice;</li>
<li>your accessibility settings, if you change them;</li>
<li>a cache of game descriptions translated into your language, and of game images and IDs looked up from Roblox, so they do not have to be fetched again.</li>
</ul>
<p>You can clear all of it by deleting this site's data in your browser settings.</p>` },
      { id: 'services', h: 'When the site talks to other services', html: `<ul>
<li><strong>Translation.</strong> In English nothing is sent. If you pick another language, the English game descriptions (only the description text, nothing about you) are sent to a translation service (Google Translate, with MyMemory as a backup) so they can be shown in your language. Like any web request, this reveals your IP address to that service.</li>
<li><strong>Roblox images.</strong> If a game's icon is not stored on this site, the page asks Roblox for it through the public proxy allorigins.win. Again only the game's name or ID is sent.</li>
<li><strong>Hosting.</strong> The site is hosted on GitHub Pages. GitHub may keep standard server logs (such as IP addresses) as described in <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub's privacy statement</a>.</li>
<li><strong>Links out.</strong> Play buttons open the game's page on roblox.com. From there, Roblox's own privacy policy applies.</li>
</ul>` },
      { id: 'children', h: 'Children', html: `<p>The site does not ask anyone for personal information, so it collects none from children either.</p>` },
      { id: 'changes', h: 'Changes', html: `<p>If the site starts doing something new with data, this page will be updated first, with a new date at the top.</p>` },
    ],
  },
  {
    lang: 'en', file: 'terms.html', title: 'Terms of use', crumb: 'Terms', ...EN_DATE,
    desc: 'Terms of use for BloxWisp, an independent hand-picked list of Roblox games. It is not affiliated with Roblox, and the games run under Roblox\'s own terms.',
    lead: 'The short rules for using the list. There is nothing to sign up for and nothing to buy here.',
    sections: [
      { id: 'what', h: 'What BloxWisp is', html: `<p>A hand-picked list of Roblox games with short descriptions. The picks and descriptions are opinions. Games change after they are listed, so a game may not match its description forever.</p>` },
      { id: 'roblox', h: 'Not affiliated with Roblox', html: `<p>BloxWisp is independent and is not affiliated with, endorsed by or sponsored by Roblox Corporation. "Roblox" is a trademark of Roblox Corporation. Game names, icons and images belong to their creators and are shown only to identify the games.</p>` },
      { id: 'paying', h: 'Playing and paying', html: `<p>Games run on Roblox, under Roblox's terms. Many games sell optional items for Robux. BloxWisp sells nothing and is not responsible for purchases made inside games.</p>` },
      { id: 'links', h: 'Links', html: `<p>Links open pages on roblox.com and other sites that BloxWisp does not control.</p>` },
      { id: 'warranty', h: 'No warranty', html: `<p>The list is provided as it is. Links were checked, but a game can be removed or changed by its creator at any time.</p>` },
    ],
  },
  {
    lang: 'en', file: 'accessibility.html', title: 'Accessibility', crumb: 'Accessibility', ...EN_DATE,
    desc: 'The BloxWisp accessibility statement: keyboard use, screen readers, contrast, reduced motion and right-to-left layout, with known limits and how to report.',
    lead: 'The goal is that anyone can browse the list, including with a keyboard, a screen reader or larger text. The site aims for WCAG 2.1 level AA.',
    sections: [
      { id: 'does', h: 'What the site does', html: `<ul>
<li>An accessibility menu on every page (the button in the corner): larger text, high contrast, underlined links, stop animations and a plainer font. Settings stay in your browser.</li>
<li>Text contrast of at least 4.5:1 against its background, checked with a measuring tool on every text element.</li>
<li>Full keyboard use with a visible focus ring, and a "skip" link at the top of every page.</li>
<li>Images of games have text alternatives with the game's name.</li>
<li>If your device is set to reduce motion, animations are switched off.</li>
<li>Right-to-left layout for Hebrew and Arabic.</li>
</ul>` },
      { id: 'limits', h: 'Known limits', html: `<ul>
<li>Game descriptions in languages other than English are machine-translated and may be imperfect.</li>
<li>Game icons come from the games' creators; text inside those images cannot be read by screen readers.</li>
</ul>` },
      { id: 'problem', h: 'Found a problem?', html: `<p>Tell us what did not work and on which device, and it will be fixed: <a href="https://github.com/bloxwisp/bloxwisp.github.io/issues">open an issue on the site's GitHub page</a>.</p>` },
    ],
  },

  /* ---------- Hebrew ---------- */
  {
    lang: 'he', file: 'privacy.html', title: 'פרטיות', crumb: 'פרטיות', ...HE_DATE,
    desc: 'מה האתר BloxWisp עושה עם המידע שלכם: בלי חשבונות, בלי פרסומות, בלי מעקב ובלי עוגיות. מה נשמר בדפדפן שלכם ומתי האתר פונה לשירותים אחרים.',
    lead: 'BloxWisp היא רשימה של משחקי רובלוקס. בעמוד הזה כתוב בדיוק מה האתר עושה עם מידע, במילים פשוטות.',
    sections: [
      { id: 'does-not', h: 'מה האתר לא עושה', html: `<ul>
<li>אין חשבונות, אין הרשמה ואין רשימת תפוצה.</li>
<li>אין פרסומות, אין כלי ניתוח ואין פיקסלים של מעקב (לא Google Analytics, לא פיקסל של פייסבוק ולא שום דבר דומה).</li>
<li>אין עוגיות (cookies).</li>
<li>הגופנים, הסקריפטים ואייקוני המשחקים מגיעים מהאתר עצמו ולא משירותים חיצוניים.</li>
</ul>` },
      { id: 'stored', h: 'מה נשמר בדפדפן שלכם', html: `<p>האתר משתמש באחסון המקומי של הדפדפן (המידע לא יוצא מהמכשיר) בשביל:</p>
<ul>
<li>השפה שבחרתם;</li>
<li>הגדרות הנגישות, אם שיניתם אותן;</li>
<li>עותק שמור של תיאורי משחקים שתורגמו לשפה שלכם, ושל תמונות ומזהים של משחקים שנשלפו מרובלוקס, כדי שלא יהיה צריך להוריד אותם שוב.</li>
</ul>
<p>אפשר למחוק את כל זה דרך מחיקת הנתונים של האתר בהגדרות הדפדפן.</p>` },
      { id: 'services', h: 'מתי האתר פונה לשירותים אחרים', html: `<ul>
<li><strong>תרגום.</strong> באנגלית לא נשלח כלום. אם בוחרים שפה אחרת, תיאורי המשחקים באנגלית (רק טקסט התיאור, שום דבר עליכם) נשלחים לשירות תרגום (Google Translate, ו-MyMemory כגיבוי) כדי להציג אותם בשפה שלכם. כמו בכל בקשה באינטרנט, השירות רואה את כתובת ה-IP שלכם.</li>
<li><strong>תמונות מרובלוקס.</strong> אם האייקון של משחק לא שמור באתר, העמוד מבקש אותו מרובלוקס דרך השירות הציבורי allorigins.win. גם כאן נשלח רק השם או המזהה של המשחק.</li>
<li><strong>אחסון.</strong> האתר מתארח ב-GitHub Pages. ייתכן ש-GitHub שומרת יומני שרת רגילים (כמו כתובות IP), כפי שמתואר <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">במדיניות הפרטיות של GitHub</a>.</li>
<li><strong>קישורים החוצה.</strong> כפתורי המשחק פותחים את עמוד המשחק ב-roblox.com. משם חלה מדיניות הפרטיות של רובלוקס.</li>
</ul>` },
      { id: 'children', h: 'ילדים', html: `<p>האתר לא מבקש מאף אחד מידע אישי, ולכן הוא לא אוסף מידע גם מילדים.</p>` },
      { id: 'changes', h: 'שינויים', html: `<p>אם האתר יתחיל לעשות משהו חדש עם מידע, העמוד הזה יתעדכן קודם, עם תאריך חדש למעלה.</p>` },
    ],
  },
  {
    lang: 'he', file: 'terms.html', title: 'תנאי שימוש', crumb: 'תנאי שימוש', ...HE_DATE,
    desc: 'תנאי השימוש ב-BloxWisp, רשימה עצמאית של משחקי רובלוקס שנבחרו ביד. האתר לא קשור לרובלוקס, והמשחקים פועלים לפי התנאים של רובלוקס עצמה.',
    lead: 'הכללים הקצרים לשימוש ברשימה. אין כאן הרשמה ואין מה לקנות.',
    sections: [
      { id: 'what', h: 'מה זה BloxWisp', html: `<p>רשימה של משחקי רובלוקס שנבחרו ביד, עם תיאורים קצרים. הבחירות והתיאורים הם דעה. משחקים משתנים אחרי שהם נכנסים לרשימה, ולכן משחק לא תמיד יתאים לתיאור שלו לנצח.</p>` },
      { id: 'roblox', h: 'לא קשור לרובלוקס', html: `<p>BloxWisp עצמאית, והיא לא קשורה ל-Roblox Corporation, לא מאושרת על ידה ולא ממומנת על ידה. "Roblox" הוא סימן מסחרי של Roblox Corporation. שמות המשחקים, האייקונים והתמונות שייכים ליוצרים שלהם, ומוצגים רק כדי לזהות את המשחקים.</p>` },
      { id: 'paying', h: 'משחק ותשלום', html: `<p>המשחקים רצים ברובלוקס, לפי התנאים של רובלוקס. הרבה משחקים מוכרים פריטים אופציונליים תמורת רובקס. BloxWisp לא מוכרת כלום ולא אחראית לרכישות בתוך המשחקים.</p>` },
      { id: 'links', h: 'קישורים', html: `<p>הקישורים פותחים עמודים ב-roblox.com ובאתרים אחרים ש-BloxWisp לא שולטת בהם.</p>` },
      { id: 'warranty', h: 'בלי אחריות', html: `<p>הרשימה מוגשת כמו שהיא. הקישורים נבדקו, אבל היוצר של משחק יכול להסיר או לשנות אותו בכל רגע.</p>` },
    ],
  },
  {
    lang: 'he', file: 'accessibility.html', title: 'נגישות', crumb: 'נגישות', ...HE_DATE,
    desc: 'הצהרת הנגישות של BloxWisp: שימוש במקלדת, קוראי מסך, ניגודיות, הפחתת תנועה ותצוגה מימין לשמאל, וגם מגבלות ידועות ואיך לדווח על בעיה בנגישות.',
    lead: 'המטרה היא שכל אחד יוכל לעבור על הרשימה, גם עם מקלדת, קורא מסך או טקסט מוגדל. האתר שואף לרמה AA של WCAG 2.1.',
    sections: [
      { id: 'does', h: 'מה האתר עושה', html: `<ul>
<li>תפריט נגישות בכל עמוד (הכפתור בפינה): טקסט גדול יותר, ניגודיות גבוהה, קו תחתון לקישורים, עצירת אנימציות וגופן פשוט יותר. ההגדרות נשמרות בדפדפן שלכם.</li>
<li>ניגודיות טקסט של 4.5:1 לפחות מול הרקע, שנבדקה בכלי מדידה על כל רכיב טקסט.</li>
<li>שימוש מלא במקלדת עם מסגרת מיקוד גלויה, וקישור "דילוג" בראש כל עמוד.</li>
<li>לתמונות המשחקים יש טקסט חלופי עם שם המשחק.</li>
<li>אם המכשיר מוגדר להפחתת תנועה, האנימציות נכבות.</li>
<li>תצוגה מימין לשמאל לעברית ולערבית.</li>
</ul>` },
      { id: 'limits', h: 'מגבלות ידועות', html: `<ul>
<li>תיאורי המשחקים בשפות שאינן אנגלית מתורגמים במכונה ועלולים להיות לא מדויקים.</li>
<li>אייקוני המשחקים מגיעים מהיוצרים שלהם; קורא מסך לא יכול לקרוא טקסט שנמצא בתוך התמונות.</li>
</ul>` },
      { id: 'problem', h: 'מצאתם בעיה?', html: `<p>ספרו לנו מה לא עבד ובאיזה מכשיר, וזה יתוקן: <a href="https://github.com/bloxwisp/bloxwisp.github.io/issues">פתחו דיווח בעמוד ה-GitHub של האתר</a>.</p>` },
    ],
  },
];
