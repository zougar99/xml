# Blogger article playbook — werlist99

A practical, repeatable structure for Windows/PC guides, troubleshooting, developer tools, and open-source projects. This is an authoring aid; it does not auto-generate or translate article content.

## Draft structure

Use the post title as the page’s only H1 (the theme renders it). Replace every bracketed note below, then remove any section that does not fit the article.

```html
<p>[In two or three sentences: describe the reader’s problem, the outcome, and who this guide is for.]</p>

<h2>الجواب المختصر</h2>
<p>[Give the short answer or safest first step. Mention important risks or a backup if relevant.]</p>

<h2>قبل ما تبدا</h2>
<ul>
  <li>النظام أو البرنامج والإصدار اللي تجرّب عليه: [اكتب الإصدار بدقة].</li>
  <li>المتطلبات أو الصلاحيات: [اكتبها، أو احذف هاد النقطة].</li>
  <li>النسخ الاحتياطي أو طريقة الرجوع: [اكتبها إذا كان التغيير كيأثر على الملفات أو الإعدادات].</li>
</ul>

<h2>الخطوات</h2>
<ol>
  <li>[إجراء واحد واضح؛ اذكر اسم الإعداد أو الأمر كما يظهر للقارئ.]</li>
  <li>[الإجراء التالي، وما الذي ينبغي أن يراه القارئ.]</li>
  <li>[أكمل الخطوات، ثم اشرح كيف يتأكد القارئ أن الحل خدم.]</li>
</ol>

<h2>إلا ما خدمش الحل</h2>
<ul>
  <li><strong>[العَرَض أو رسالة الخطأ]:</strong> [سبب محتمل وخطوة آمنة للتجربة.]</li>
</ul>

<h2>أسئلة شائعة</h2>
<h3>[سؤال حقيقي كيتكرر؟]</h3>
<p>[جواب مباشر ومختصر. احذف القسم إذا ما عندكش أسئلة مفيدة.]</p>

<h2>المصادر</h2>
<ul>
  <li><a href="[رابط مصدر رسمي أو توثيق موثوق]">[اسم المصدر]</a></li>
</ul>
```

## Before publishing

- **Title and URL:** Make the title specific about the result. Choose the permalink before publishing where possible; avoid changing a live URL unless you can set up a redirect.
- **Search Description:** Write a distinct, accurate description for this post in Blogger’s Search Description field. Do not reuse site-wide boilerplate or promise a result the article does not deliver.
- **Test details:** Name the actual Windows build, app version, device, or conditions you checked. If you did not test a detail, do not present it as tested.
- **Steps and images:** Keep steps in order; use screenshots only when they help. Give each meaningful screenshot descriptive alt text, and remove private information from screenshots.
- **Headings:** Use H2 for main sections and H3 for subsections. The theme builds a table of contents from headings; do not add another H1 inside the article.
- **Labels:** Use the existing Blogger labels where they fit: `Troubleshooting`, `Tech Guides`, `Software & Tools`, `News & Updates`, and `Productivity Tips`. Put the main topic label first: the theme uses the first label to find related posts. Add other labels only when they genuinely apply.
- **Internal links:** Add two or three useful links to relevant posts or category pages when they help the reader continue. The theme also shows related posts from the first label; that widget is supplemental, not a substitute for contextual links.
- **Sources and FAQ:** Link to official documentation for commands, downloads, or technical claims. Keep FAQ answers visible in the article; do not add FAQ markup for hidden or nonexistent answers.
- **Updates:** The theme displays Blogger’s last-updated date when it differs from the publication date. Update the post only when you make a substantive correction or refresh; do not change dates just to make an old post look new.
- **Languages:** The site language toggle translates interface text only. Publish a genuinely translated article as separate authored content if you want it in another language; do not imply that the original body was translated.

## After publishing — Search Console

1. Check the live post in a signed-out browser and confirm its canonical URL, title, description, robots directive, and main image.
2. In Google Search Console, use URL Inspection to check the published URL and Google-selected canonical. Request indexing only when appropriate; it is not a substitute for fixing crawl or canonical issues.
3. Confirm the sitemap is submitted and readable. Review indexing status and the Search Performance report periodically, then improve articles based on real queries and user needs.
4. After a meaningful update, recheck the live page and its modified date. Do not treat local XML validation as proof that Google has indexed or accepted the page.

> This workflow is manual: the repository has no Search Console connection, and the actual post inventory and account permissions are not available here.
