/* The books of Sheikh Musaed al-Tayyar and Sheikh Abdullah al-Tayyar (his ask Dec 22), each under its kind; only those on the Quran (his words, Dec 22: «انا عاوز كتب القرآن بس»).
   Every PDF stays on its author's own site (attyyar.org, draltayyar.com): linked from there, never copied here. Each address was opened and
   its title compared, Dec 22. ids: web:m<n> = Musaed, page books/<n>; web:a<n> = Abdullah, his own number; web:v<n> = Abdullah's collected works. */
window.Ulama=(()=>{
const MUT=[["huffaz","مصحف الحفاظ، في ضبط وتوجيه فواصل الآي ومتشابه الألفاظ، لرمضان عيد مشاهرة (ملوَّن، دار الحفاظ)"],["Quran22s","مصحف التبيان في متشابهات القرآن، لياسر محمد مرسي بيومي (ملوَّن، طبعة دار التقوى)"],["Quran21s","مصحف التبيان المفصل لمتشابهات القرآن، لياسر محمد مرسي بيومي (ملوَّن، طبعة دار التقوى)"],["web:a56","الآيات المتشابهات: حكم وأسرار، فوائد وأحكام، لعبد الله الطيار (طبعة دار التدمرية)"]];
const GROUPS=[
 ["كتب الشيخ مساعد الطيار › التفسير وأصوله",[["web:m33","التفسير اللغوي للقرآن الكريم"],
  ["web:m32","التحرير في أصول التفسير"],
  ["web:m21","فصول في أصول التفسير"],
  ["web:m25","شرح مقدمة في أصول التفسير لابن تيمية"],
  ["web:m19","شرح مقدمة تفسير الطبري"],
  ["web:m26","شرح مقدمة تفسير ابن عطية"],
  ["web:m31","شرح مقدمة تفسير الراغب الأصفهاني"],
  ["web:m15","شرح مقدمة التسهيل لابن جزي"],
  ["web:m17","أنواع التصنيف المتعلقة بتفسير القرآن"],
  ["web:m13","مفهوم التفسير والتأويل والاستنباط والتدبر والمفسر"],
  ["web:m20","وقوف القرآن وأثرها في التفسير"],
  ["web:m16","تفسير جزء عم"]]],
 ["كتب الشيخ مساعد الطيار › علوم القرآن",[["web:m24","المحرر في علوم القرآن"],
  ["web:m22","علوم القرآن عند الإمام الشاطبي"],
  ["web:m23","أقوال السلف في الحروف المقطعة"],
  ["web:m14","الإعجاز العلمي إلى أين؟"],
  ["web:m27","مقالات في علوم القرآن وأصول التفسير (الجزء الأول)"],
  ["web:m28","مقالات في علوم القرآن وأصول التفسير (الجزء الثاني)"],
  ["web:m29","بحوث محكمة في علوم القرآن وأصول التفسير (الجزء الأول)"],
  ["web:m30","بحوث محكمة في علوم القرآن وأصول التفسير (الجزء الثاني)"]]],
 ["كتب الشيخ مساعد الطيار › التدبر",[["web:m18","الحال مع القرآن في رمضان"]]],
 ["كتب الشيخ عبد الله الطيار",[["web:a120","دور القرآن في حماية الناشئة"],
  ["web:v1","الآيات المتشابهات، نسخة مجموع مؤلفاته (المجلد الأول)"]]]];
// Musaed: file on his site, size in megabytes; Abdullah: the book's page on his site
const MF={"33":["49WRtiJ9kT8vcQ",75],"32":["XGjdCkBC7hKX6g",20],"21":["SCclxdBzmgPMeQ",9],"25":["TrbwetBwagX53g",6],"19":["7R-mrxIUDt3fdQ",7],"26":["GJWmIiWAj-HcwA",35],"31":["FA67QRSyL2qjpg",73],"15":["0D0tkFsMu8ZjYQ",5],"17":["23JRsmygBWus7A",3],"13":["UQzDxe99mj-f7Q",3],"20":["2_yrTw71SB3pZA",6],"16":["TMksXtuuqIHm2w",4],"24":["Hu76q6vsy6voaw",5],"22":["ESNgz1FartQ-Qg",17],"23":["tyDV7zVf4rWVKw",4],"14":["FhEvK21Dptflkw",6],"27":["lcoG5LLDiVUYyw",18],"28":["sJN8cLYXZmCy1Q",21],"29":["6kZ7IAnSItyybA",43],"30":["WeJN2QIELNlcrQ",33],"18":["smINGFqU6O5-hA",3]};
const AP={"56":"77234","120":"77321"};
const D='https://draltayyar.com/', U=D+'wp-content/uploads/';
// {k: name of the saved copy, u: the PDF, p: the book's page, z: megabytes if known, tab: his site lets no other page show it inside itself}
function book(id){ const c=id[4], n=id.slice(5);
  if(c==='m'&&MF[n]) return {k:'web_m'+n,u:'https://attyyar.org/media/document/2026/12/'+MF[n][0]+'.pdf',p:'https://attyyar.org/books/'+n,z:MF[n][1],tab:1};
  if(c==='v') return {k:'web_v'+n,u:U+'2020/07/m'+n+'.pdf',p:D+'books/'};
  if(c==='a'){ const [b,r]=n.split('-'); return {k:'web_a'+n,u:U+(+b>140?'2026/higher140bookspdf/':'2024/140bookspdf/')+b.padStart(4,'0')+(r?'-'+r:'')+'.pdf',p:D+'books/'+(AP[n]?AP[n]+'/':'')}; }
  return null; }
function into(B){ const m=B.find(g=>g[0]==='كتب المتشابهات'); if(m) m[1].unshift(...MUT); B.push(...GROUPS); }
return {into,book,groups:GROUPS};
})();
