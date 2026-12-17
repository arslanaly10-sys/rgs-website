// Privacy policy and cookie-consent copy. A plain-language template written to Saudi Arabia's
// Personal Data Protection Law (PDPL). Items in [brackets] are for RGS to confirm, and a lawyer
// should review the whole text before launch.

export type Legal = {
  privacy: {
    title: string;
    lead: string;
    updated: string;
    draft: string;
    sections: { h: string; body: string[] }[];
  };
  consent: {
    text: string;
    policy: string;
    accept: string;
    reject: string;
    settings: string;
  };
};

export const legalEn: Legal = {
  privacy: {
    title: "Privacy policy",
    lead: "What we collect when you use this website, why, and the choices you have.",
    updated: "Last updated: [date to confirm]",
    draft: "Draft for RGS legal review. Details in [brackets] are still to confirm.",
    sections: [
      {
        h: "Who we are",
        body: [
          "This website is run by Resa Gulf Scaffolding Co. Ltd. (\"RGS\", \"we\"), part of Tamimi Holdings. Commercial Registration [CR number to confirm], Khobar Pavilion, 2nd floor, King Faisal Ibn Abdulaziz St., Rawabi, Al Khobar 34421, Saudi Arabia.",
          "For any privacy question or request, write to [privacy@rgsksa.com, to confirm] or call 9200 16 980.",
        ],
      },
      {
        h: "What we collect",
        body: [
          "Details you send us through a form, WhatsApp or the assistant: your name, company, phone, email, project details, the equipment you ask about and, for job applications, your CV.",
          "Basic visit data: pages viewed, device and browser type, approximate country and the ad or link that brought you here. Vercel Analytics records this without cookies. Google Analytics only runs if you accept analytics cookies.",
          "We do not ask for ID numbers, bank details or health information through this website.",
        ],
      },
      {
        h: "Why we use it",
        body: [
          "To answer quote, rental and prequalification requests and follow up on them.",
          "To consider job applications.",
          "To understand which pages help visitors, and to keep the site secure and working.",
          "We rely on your consent, on steps you ask us to take before a contract, and on our legitimate interest in running and improving our business, as the PDPL allows.",
        ],
      },
      {
        h: "Who sees it",
        body: [
          "RGS staff who handle your request, and service providers that work for us: Vercel (website hosting and analytics), Resend (email delivery), Anthropic (the AI assistant, which only sees what you type into it) and, if you accept cookies, Google Analytics.",
          "Some of these providers store data outside Saudi Arabia. We only use providers that protect it to the standard the PDPL requires. [Transfer safeguards to confirm.]",
          "We never sell your data.",
        ],
      },
      {
        h: "How long we keep it",
        body: [
          "Enquiries: up to [24 months, to confirm] after our last contact, unless they become a contract, in which case we keep them as the law requires.",
          "Job applications: up to [12 months, to confirm], unless you ask us to delete them sooner.",
          "Analytics: up to 14 months.",
        ],
      },
      {
        h: "Your rights",
        body: [
          "Under the PDPL you can ask to know what data we hold about you, get a copy, correct it, have it deleted, or withdraw your consent at any time.",
          "Write to [privacy@rgsksa.com, to confirm]. We reply within 30 days. If you are not satisfied, you can complain to the Saudi Data & AI Authority (SDAIA).",
        ],
      },
      {
        h: "Cookies",
        body: [
          "The site works without cookies. With your permission we set Google Analytics cookies (_ga and _ga_*) to count visits; they last up to 14 months.",
          "We also store a few small preferences in your browser: your cookie choice, the rental list you are building and the first page of your visit. They never leave your device unless you send a form.",
          "You can change your cookie choice at any time with the \"Cookie settings\" link at the bottom of every page.",
        ],
      },
      {
        h: "Changes",
        body: ["If we change this policy we will update the date above. Big changes will be shown on the site."],
      },
    ],
  },
  consent: {
    text: "We use cookies to count visits and improve the site, only if you agree.",
    policy: "Privacy policy",
    accept: "Accept",
    reject: "Decline",
    settings: "Cookie settings",
  },
};

export const legalAr: Legal = {
  privacy: {
    title: "سياسة الخصوصية",
    lead: "ما الذي نجمعه عند استخدامك لهذا الموقع، ولماذا، وما هي خياراتك.",
    updated: "آخر تحديث: [التاريخ قيد التأكيد]",
    draft: "مسودة للمراجعة القانونية لدى RGS. البيانات بين [أقواس] قيد التأكيد.",
    sections: [
      {
        h: "من نحن",
        body: [
          "يدير هذا الموقع شركة ريسا الخليج للسقالات المحدودة (\"RGS\"، \"نحن\")، إحدى شركات مجموعة التميمي. السجل التجاري [رقم السجل قيد التأكيد]، خبر بافيليون، الدور الثاني، شارع الملك فيصل بن عبدالعزيز، الروابي، الخبر 34421، المملكة العربية السعودية.",
          "لأي استفسار أو طلب يخص الخصوصية، راسلنا على [privacy@rgsksa.com، قيد التأكيد] أو اتصل على 920016980.",
        ],
      },
      {
        h: "ما الذي نجمعه",
        body: [
          "البيانات التي ترسلها لنا عبر النماذج أو واتساب أو المساعد: الاسم والشركة والجوال والبريد الإلكتروني وتفاصيل المشروع والمعدات المطلوبة، وفي طلبات التوظيف سيرتك الذاتية.",
          "بيانات أساسية عن الزيارة: الصفحات التي شاهدتها ونوع الجهاز والمتصفح والدولة التقريبية والإعلان أو الرابط الذي أوصلك إلينا. تسجّل Vercel Analytics هذه البيانات دون ملفات تعريف الارتباط. ولا تعمل Google Analytics إلا إذا وافقت على ملفات التحليل.",
          "لا نطلب عبر هذا الموقع أرقام هوية أو بيانات بنكية أو معلومات صحية.",
        ],
      },
      {
        h: "لماذا نستخدمها",
        body: [
          "للرد على طلبات العروض والتأجير والتأهيل المسبق ومتابعتها.",
          "لدراسة طلبات التوظيف.",
          "لمعرفة الصفحات المفيدة للزوار، وللحفاظ على أمان الموقع وعمله.",
          "نعتمد على موافقتك، وعلى الخطوات التي تطلبها منا قبل التعاقد، وعلى مصلحتنا المشروعة في إدارة أعمالنا وتطويرها، وفق ما يسمح به نظام حماية البيانات الشخصية.",
        ],
      },
      {
        h: "من يطّلع عليها",
        body: [
          "موظفو RGS الذين يتابعون طلبك، ومقدمو خدمات يعملون لصالحنا: Vercel (استضافة الموقع والتحليلات)، وResend (إرسال البريد)، وAnthropic (المساعد الذكي، ولا يرى إلا ما تكتبه فيه)، وGoogle Analytics إذا وافقت على ملفات التعريف.",
          "بعض هؤلاء المزودين يخزّنون البيانات خارج المملكة. ولا نتعامل إلا مع من يحميها بالمستوى الذي يتطلبه النظام. [ضمانات النقل قيد التأكيد.]",
          "لا نبيع بياناتك أبداً.",
        ],
      },
      {
        h: "مدة الاحتفاظ",
        body: [
          "الاستفسارات: حتى [24 شهراً، قيد التأكيد] بعد آخر تواصل، ما لم تتحول إلى عقد فنحتفظ بها وفق ما يتطلبه النظام.",
          "طلبات التوظيف: حتى [12 شهراً، قيد التأكيد]، ما لم تطلب حذفها قبل ذلك.",
          "بيانات التحليلات: حتى 14 شهراً.",
        ],
      },
      {
        h: "حقوقك",
        body: [
          "يحق لك وفق نظام حماية البيانات الشخصية أن تعرف البيانات التي نحتفظ بها عنك، وأن تحصل على نسخة منها، وأن تصححها أو تطلب حذفها، وأن تسحب موافقتك في أي وقت.",
          "راسلنا على [privacy@rgsksa.com، قيد التأكيد] ونرد خلال 30 يوماً. وإن لم تكن راضياً يمكنك تقديم شكوى إلى الهيئة السعودية للبيانات والذكاء الاصطناعي (سدايا).",
        ],
      },
      {
        h: "ملفات تعريف الارتباط",
        body: [
          "يعمل الموقع دون ملفات تعريف الارتباط. وبإذنك نضع ملفات Google Analytics (‎_ga و‎_ga_*) لإحصاء الزيارات، وتبقى حتى 14 شهراً.",
          "كما نحفظ في متصفحك بعض التفضيلات البسيطة: اختيارك بشأن الملفات، وقائمة التأجير التي تعدّها، وأول صفحة زرتها. ولا تغادر جهازك إلا إذا أرسلت نموذجاً.",
          "يمكنك تغيير اختيارك في أي وقت عبر رابط \"إعدادات الملفات\" أسفل كل صفحة.",
        ],
      },
      {
        h: "التعديلات",
        body: ["إذا عدّلنا هذه السياسة سنحدّث التاريخ أعلاه، وسنعرض التغييرات الكبيرة على الموقع."],
      },
    ],
  },
  consent: {
    text: "نستخدم ملفات تعريف الارتباط لإحصاء الزيارات وتحسين الموقع، فقط إذا وافقت.",
    policy: "سياسة الخصوصية",
    accept: "موافق",
    reject: "رفض",
    settings: "إعدادات الملفات",
  },
};

export const getLegal = (l: "en" | "ar") => (l === "ar" ? legalAr : legalEn);
