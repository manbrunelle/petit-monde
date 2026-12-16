// Local reading bookmarks, separate for each child and validated in family backups.
const ids=['older','younger'];
export function validateBookmarks(s){if(!s||typeof s!=='object'||Array.isArray(s)||Object.keys(s).length>2)throw Error('Marque-pages invalides');for(const [profile,books] of Object.entries(s)){if(!ids.includes(profile)||!books||typeof books!=='object'||Array.isArray(books)||Object.keys(books).length>100)throw Error('Marque-pages invalides');for(const [id,p] of Object.entries(books))if(!/^[a-f0-9]{32}$/.test(id)||!p||Object.keys(p).length!==2||!Number.isInteger(p.page)||p.page<0||p.page>=80||typeof p.favorite!=='boolean')throw Error('Marque-page invalide')}return s}
export function bookmark(s,profile,id){validateBookmarks(s);return s[profile]?.[id]||{page:0,favorite:false}}
export function setBookmark(s,profile,id,patch){const old=bookmark(s,profile,id);const next={...s,[profile]:{...(s[profile]||{}),[id]:{...old,...patch}}};return validateBookmarks(next)}
export function readingPage(s,profile,book){return Math.min(Math.max(0,book.pages.length-1),bookmark(s,profile,book.id).page)}

// A bookmark on a later page is resumable, including the final page. It does not imply completion.
export function hasReadingBookmark(s,profile,book){return book.pages.length>1&&readingPage(s,profile,book)>0}
