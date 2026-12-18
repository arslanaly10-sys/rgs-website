/**
 * P2 content: industry pages, coverage map, shutdowns & turnarounds, Vision 2030,
 * service FAQs, extra enquiry types, document slots and the client portal page.
 * Same rule as p1.ts: `verified: false` items are not rendered.
 */

type Industry = { challenges: string[]; approach: string; projects: number[] };
type Faq = { q: string; a: string };
export type EnquiryType = "survey" | "tender" | "consult" | "availability" | "shutdown";

const en = {
  industry: {
    challengesTitle: "What makes access hard here",
    approachTitle: "How we approach it",
    servicesTitle: "Services for this industry",
    projectsTitle: "Related projects",
    cta: "Discuss your project",
    back: "All industries",
    items: {
      "oil-gas": {
        challenges: ["Live, hazardous plant where hot work and permits control every move", "Pipe racks, vessels and towers with little room to build", "Insulation and maintenance crews who can't start until access is tagged"],
        approach: "We plan access with your operations and permit teams, use system scaffold where speed matters and tube & fitting where geometry demands it, and inspect and tag every structure before handover.",
        projects: [0, 3],
      },
      petrochemical: {
        challenges: ["Tight shutdown windows where scaffolding is first in and last out", "Hundreds of access points that change as the work changes", "Insulation, painting and inspection trades waiting on the same structures"],
        approach: "We freeze the access list with the shutdown scope, pre-stage material by work front, and keep a modification crew on site so access changes don't hold up other trades.",
        projects: [1],
      },
      "offshore-marine": {
        challenges: ["No ground to build from under decks, jackets and hulls", "Weather and vessel schedules that limit working days", "Every tube and fitting has to be shipped, counted and secured"],
        approach: "We use suspended scaffolding, V-Deck and cradles where there is no ground support, and plan materials and crews around marine logistics.",
        projects: [0, 3, 4],
      },
      construction: {
        challenges: ["Programmes where every day of access delay costs money", "Changing site layouts as the building rises", "Crews and materials moving between floors"],
        approach: "We combine scaffolding, hoists and shoring under one contract, so one team plans the access, the vertical transport and the temporary support.",
        projects: [2],
      },
      "high-rise": {
        challenges: ["Facade work at height on occupied or busy streets", "Moving finishing crews and materials up the building", "Wind and edge protection on exposed elevations"],
        approach: "Mast climbing platforms and hoists carry crews and materials up the facade, with cradles for later maintenance and finishing.",
        projects: [2],
      },
      "power-utilities": {
        challenges: ["Boilers, turbines and pipework inside running plants", "Outage windows that can't slip", "Insulation repairs at height"],
        approach: "We provide industrial scaffolding and insulation together, so access and insulation crews work to one plan during outages.",
        projects: [],
      },
      infrastructure: {
        challenges: ["Bridges, culverts and structures over water or traffic", "Heavy temporary loads during pours", "Access where ground support isn't possible"],
        approach: "We supply shoring for pours, suspended access for spans and soffits, and scaffolding for piers and abutments.",
        projects: [4],
      },
      entertainment: {
        challenges: ["Tall interior volumes with finished floors to protect", "Tight handover dates before opening", "Complex ceilings, screens and rigging points"],
        approach: "We design interior access that spreads loads, protects finishes and comes down quickly for handover.",
        projects: [5],
      },
      manufacturing: {
        challenges: ["Production lines that can't stop for long", "Roofs, silos and equipment that need regular maintenance", "Limited laydown space inside the plant"],
        approach: "We plan short, phased installations around production and supply rental equipment for in-house maintenance teams.",
        projects: [],
      },
    } as Record<string, Industry>,
  },

  map: {
    title: "Project locations",
    lead: "Our head office is in Al Khobar. These are the published projects we have delivered, by region.",
    headOffice: "Head office",
    regions: [
      { id: "east", name: "Eastern Province", body: "Home of our head office and most of our published project work, onshore and offshore." },
      { id: "central-west", name: "Central & West", body: "Riyadh, Jeddah, Makkah and the western coast." },
      { id: "north", name: "North & giga-projects", body: "Tabuk, NEOM and the northern development zones." },
    ],
    pins: [
      { id: "khobar", name: "Al Khobar", type: "office", region: "east", lon: 50.21, lat: 26.28, verified: true },
      { id: "dammam", name: "Dammam", type: "project", region: "east", lon: 50.1, lat: 26.43, verified: false },
      { id: "jubail", name: "Jubail", type: "project", region: "east", lon: 49.66, lat: 27.01, verified: false },
      { id: "ras-tanura", name: "Ras Tanura", type: "project", region: "east", lon: 50.16, lat: 26.64, verified: false },
      { id: "offshore", name: "Arabian Gulf offshore", type: "project", region: "east", lon: 49.9, lat: 27.9, verified: false },
      { id: "riyadh", name: "Riyadh", type: "project", region: "central-west", lon: 46.72, lat: 24.71, verified: false },
      { id: "jeddah", name: "Jeddah", type: "project", region: "central-west", lon: 39.17, lat: 21.54, verified: false },
      { id: "yanbu", name: "Yanbu", type: "project", region: "central-west", lon: 38.06, lat: 24.09, verified: false },
      { id: "tabuk", name: "Tabuk", type: "project", region: "north", lon: 36.57, lat: 28.38, verified: false },
      { id: "neom", name: "NEOM", type: "project", region: "north", lon: 35.2, lat: 28.0, verified: false },
    ],
    legendOffice: "Office",
    legendProject: "Completed project",
    projectsIn: "Published projects in this region",
    none: "No published projects here yet. Ask us about work in this region.",
    contact: "Regional contact",
    contactValue: "Head office, Al Khobar · 9200 16 980",
    ask: "Ask about this region",
  },

  shutdown: {
    title: "Shutdowns & turnarounds",
    lead: "In a turnaround, scaffolding is first in and last out. We plan access with your shutdown team so it never becomes the critical path.",
    capsTitle: "What we bring to your shutdown",
    caps: [
      { verified: true, name: "Planned shutdown scaffolding", body: "Access planned against your work list, staged by unit and work front before the shutdown starts." },
      { verified: true, name: "Maintenance access", body: "Scaffolding for inspection, repair and maintenance crews in live and shut-down plant." },
      { verified: true, name: "Industrial insulation support", body: "Insulation removal and reinstatement planned with the access, under the same contract." },
      { verified: true, name: "Material and equipment planning", body: "Material lists, deliveries and laydown planned with you ahead of mobilisation." },
      { verified: false, name: "Turnaround workforce mobilisation", body: "Additional scaffolders and supervisors mobilised for peak shutdown demand." },
      { verified: false, name: "Rapid access modifications", body: "Standby crews to change access as inspection findings change the scope." },
      { verified: false, name: "Multi-shift operations", body: "Day and night shifts to keep access ahead of other trades." },
      { verified: false, name: "Emergency access", body: "Response crews for unplanned access needs during operations." },
    ],
    stepsTitle: "How we plan a turnaround",
    steps: [
      { name: "Scope freeze", body: "We take your work list and turn it into an access list, unit by unit." },
      { name: "Survey & design", body: "We walk the units and design access for each work front." },
      { name: "Pre-staging", body: "Material is delivered and staged by work front before the shutdown starts." },
      { name: "Erect, inspect, tag", body: "Access goes up in your priority order, inspected and tagged before handover." },
      { name: "Modify & dismantle", body: "We change access as findings come in, then clear the units for restart." },
    ],
    formTitle: "Discuss your upcoming shutdown",
    formLead: "Tell us the plant, the window and the scope. Our team will acknowledge within one working day and arrange a planning call.",
    blog: "Read: 7 access decisions to make before your turnaround",
  },

  vision: {
    title: "Vision 2030 & local content",
    lead: "We build access for the projects that are changing the Kingdom, and we train the Saudi crews who build it.",
    items: [
      { verified: true, name: "Training Saudi talent", body: "Our training and HSE programme teaches people to work safely at height, to recognised CISRS and ONSAC standards." },
      { verified: true, name: "Contributing to Saudi infrastructure", body: "Access for energy, industrial, commercial and entertainment projects across the Eastern Province and beyond." },
      { verified: false, name: "Saudisation", body: "" },
      { verified: false, name: "Apprenticeships", body: "" },
      { verified: false, name: "Local suppliers and procurement", body: "" },
      { verified: false, name: "IKTVA performance", body: "" },
      { verified: false, name: "Knowledge transfer", body: "" },
      { verified: false, name: "Environmental responsibility", body: "" },
    ],
    careers: "Build your career with RGS",
    training: "Our training service",
  },

  faqTitle: "Questions we're often asked",
  galleryTitle: "Examples of this work",
  datasheet: "Download the datasheet",
  inlineTitle: "Ask about this service",
  faqs: {
    scaffolding: [
      { q: "Do you design the scaffold or just erect it?", a: "We do both. We survey the site, design the scaffold for the job and the load, then erect, inspect, tag and later dismantle it." },
      { q: "Which scaffold systems do you use?", a: "System scaffold where speed and repetition matter, and tube & fitting where the geometry is complex. We choose per work front." },
      { q: "Who inspects the scaffold?", a: "Our competent inspectors inspect and tag every scaffold before use and re-inspect it at the intervals your site requires." },
    ],
    waterproofing: [
      { q: "What surfaces do you waterproof?", a: "Roofs, podiums, basements, wet areas and water-retaining structures. We confirm the system after inspecting the substrate." },
      { q: "Do you prepare the surface?", a: "Yes. Surface preparation is part of the scope, because most waterproofing failures start with poor preparation." },
      { q: "Can you work on live buildings?", a: "Yes. We phase the work so the building can stay in use." },
    ],
    insulation: [
      { q: "What do you insulate?", a: "Pipework, vessels, tanks and equipment in industrial plants, for hot and cold service and personnel protection." },
      { q: "Do you supply the cladding too?", a: "Yes. We install insulation and its protective cladding as one scope." },
      { q: "Can you combine insulation with scaffolding?", a: "Yes. Planning access and insulation together avoids waiting between trades." },
    ],
    "mast-climbers": [
      { q: "When is a mast climber better than scaffolding?", a: "On tall facades, where a mast climber carries crews and materials up the building faster and with less material than full scaffolding." },
      { q: "Single or twin mast?", a: "It depends on the facade length and the load. We recommend a configuration after reviewing your elevations." },
      { q: "Do you provide operators?", a: "Ask us. We can supply, install and support the platforms for the duration of the work." },
    ],
    hoists: [
      { q: "Passenger or material hoist?", a: "We supply both. The choice depends on what needs to move, how often and to which floors." },
      { q: "Who installs and ties the hoist?", a: "Our team installs the hoist and its ties to the building, then inspects it before use." },
      { q: "Can the hoist rise with the building?", a: "Yes. Masts can be extended as the structure goes up." },
    ],
    shoring: [
      { q: "What does shoring support?", a: "Slabs, beams and structures during concrete pours and other temporary works." },
      { q: "Do you plan the shoring layout?", a: "Yes. Each layout is planned around project geometry, loading and the pour sequence." },
      { q: "Can shoring be rented?", a: "Yes. Props, towers and frames are available from our rental catalogue." },
    ],
    cradles: [
      { q: "What are cradles used for?", a: "Facade installation, cleaning, painting and maintenance where ground-based access isn't practical." },
      { q: "Do you install the suspension system?", a: "Yes. We install, inspect and support the cradle and its suspension arrangement." },
      { q: "Temporary or permanent?", a: "We supply cradles for construction and maintenance projects. Ask us about your building." },
    ],
    "v-deck": [
      { q: "What is V-Deck?", a: "A suspended working deck that gives a full platform where ground-supported scaffolding can't reach, such as under offshore decks." },
      { q: "Where is it used?", a: "Offshore platforms, marine structures, bridges and other areas with no ground support." },
      { q: "How is it installed?", a: "It is suspended from the structure above and installed by trained crews to a planned method." },
    ],
    rental: [
      { q: "Can I rent without installation?", a: "Yes. Build a list in our rental catalogue and we'll confirm availability and price." },
      { q: "Do you deliver?", a: "Yes. Equipment is delivered to site, counted and tagged." },
      { q: "Can I buy instead of rent?", a: "Ask our team. We rent, lease and sell selected equipment." },
    ],
    training: [
      { q: "Who is the training for?", a: "Scaffolders, supervisors and anyone who works at height on your sites." },
      { q: "Which standards do you follow?", a: "Our scaffolder training follows the CISRS and ONSAC schemes." },
      { q: "Can you train on our site?", a: "Ask us about on-site training for your teams." },
    ],
  } as Record<string, Faq[]>,

  enquiry: {
    title: "Other ways to start",
    lead: "Not ready for a quote yet? Pick what you need and we'll take it from there.",
    types: {
      survey: { name: "Request a site survey", line: "We visit your site and recommend an access solution." },
      tender: { name: "Invite RGS to tender", line: "Send us your tender details and deadline." },
      consult: { name: "Technical consultation", line: "Talk to an engineer about a difficult access problem." },
      availability: { name: "Check equipment availability", line: "Tell us what you need and when." },
      shutdown: { name: "Plan a shutdown", line: "Access planning for your turnaround." },
    } as Record<EnquiryType, { name: string; line: string }>,
    fields: {
      site: "Site location",
      date: "Preferred date",
      tenderRef: "Tender reference",
      deadline: "Submission deadline",
      topic: "What do you need help with?",
      equipment: "Equipment and quantities",
      period: "Hire period",
      plant: "Plant or facility",
      window: "Shutdown window",
      scope: "Scope and work list",
    },
    send: "Send",
    sent: "Thank you, {name}. Your reference is {ref}. Our team will acknowledge your enquiry within one working day and confirm the next steps.",
    failed: "We couldn't send this right now. Please call 9200 16 980 or use WhatsApp.",
  },

  docs: {
    title: "Company documents",
    lead: "Current documents for your bid and procurement teams.",
    items: [
      { id: "profile", name: "Corporate profile", file: "" },
      { id: "equipment", name: "Equipment catalogue", file: "" },
      { id: "rental", name: "Rental equipment catalogue", file: "" },
      { id: "hse", name: "HSE capability statement", file: "" },
      { id: "engineering", name: "Engineering capability statement", file: "" },
      { id: "portfolio", name: "Project reference portfolio", file: "" },
    ],
    datasheets: {} as Record<string, string>,
  },

  portal: {
    title: "Client portal",
    lead: "A single place for your projects with RGS: scaffolds, inspections, progress and documents.",
    badge: "Demo available",
    open: "Open the client portal",
    demoNote: "The portal is in demo with sample data. Your RGS project contact will set up your account when it goes live.",
    featuresTitle: "What it does",
    features: [
      { name: "Project progress", body: "See the status of each scaffold and work front." },
      { name: "Inspection records", body: "Download inspection certificates and handover records." },
      { name: "QR scaffold tags", body: "Scan a tag on site to see the scaffold's status and inspection history." },
      { name: "Requests", body: "Ask for modifications, maintenance or new access." },
      { name: "Rental management", body: "Track equipment on hire, returns and off-hire dates." },
      { name: "Documents & invoices", body: "Find project documents and invoice status in one place." },
    ],
    notify: "Want an account for your project? Tell us and we'll set it up.",
    notifyCta: "Contact us",
  },
};

export type P2 = typeof en;

const arIndustries: Record<string, Industry> = {
  "oil-gas": {
    challenges: ["منشآت عاملة وخطرة تتحكم فيها تصاريح العمل الساخن بكل خطوة", "حوامل أنابيب وأوعية وأبراج بمساحة ضيقة للبناء", "فرق عزل وصيانة لا تبدأ قبل وسم السقالة"],
    approach: "نخطط للوصول مع فرق التشغيل والتصاريح لديك، ونستخدم السقالات النظامية حيث تهم السرعة وسقالات الأنابيب والوصلات حيث تفرض الهندسة ذلك، ونفحص كل هيكل ونسِمه قبل التسليم.",
    projects: [0, 3],
  },
  petrochemical: {
    challenges: ["نوافذ إيقاف ضيقة تكون فيها السقالات أول من يدخل وآخر من يخرج", "مئات نقاط الوصول التي تتغير بتغير العمل", "فرق عزل ودهان وفحص تنتظر الهياكل نفسها"],
    approach: "نثبّت قائمة الوصول مع نطاق الإيقاف، ونجهز المواد مسبقاً حسب جبهة العمل، ونُبقي فريق تعديل في الموقع كي لا يؤخر تغيير الوصول الحِرف الأخرى.",
    projects: [1],
  },
  "offshore-marine": {
    challenges: ["لا أرض للبناء منها تحت الأسطح والهياكل والسفن", "طقس وجداول سفن تحد من أيام العمل", "كل أنبوب ووصلة يجب شحنها وعدّها وتثبيتها"],
    approach: "نستخدم السقالات المعلّقة ومنصات V-Deck والسلال حيث لا يوجد دعم أرضي، ونخطط المواد والفرق حول الخدمات اللوجستية البحرية.",
    projects: [0, 3, 4],
  },
  construction: {
    challenges: ["برامج عمل يكلّف فيها كل يوم تأخير في الوصول مالاً", "مخطط موقع يتغير مع ارتفاع المبنى", "حركة فرق ومواد بين الطوابق"],
    approach: "نجمع السقالات والرافعات والدعامات في عقد واحد، ففريق واحد يخطط للوصول والنقل الرأسي والدعم المؤقت.",
    projects: [2],
  },
  "high-rise": {
    challenges: ["أعمال واجهات على ارتفاع في شوارع مزدحمة أو مبانٍ مأهولة", "نقل فرق التشطيب والمواد إلى أعلى المبنى", "الرياح وحماية الحواف على الواجهات المكشوفة"],
    approach: "تنقل منصات الصاري والرافعات الفرق والمواد على الواجهة، مع السلال لأعمال الصيانة والتشطيب اللاحقة.",
    projects: [2],
  },
  "power-utilities": {
    challenges: ["غلايات وتوربينات وأنابيب داخل محطات عاملة", "نوافذ توقف لا تحتمل التأخير", "إصلاحات عزل على ارتفاع"],
    approach: "نوفر السقالات الصناعية والعزل معاً، فتعمل فرق الوصول والعزل وفق خطة واحدة خلال فترات التوقف.",
    projects: [],
  },
  infrastructure: {
    challenges: ["جسور ومنشآت فوق المياه أو الطرق", "أحمال مؤقتة ثقيلة أثناء الصب", "وصول حيث لا يمكن الدعم الأرضي"],
    approach: "نوفر الدعامات للصب، والوصول المعلّق للبحور والأسقف السفلية، والسقالات للركائز والدعامات الطرفية.",
    projects: [4],
  },
  entertainment: {
    challenges: ["أحجام داخلية عالية بأرضيات منتهية يجب حمايتها", "مواعيد تسليم ضيقة قبل الافتتاح", "أسقف وشاشات ونقاط تعليق معقدة"],
    approach: "نصمم وصولاً داخلياً يوزع الأحمال ويحمي التشطيبات ويُفك بسرعة للتسليم.",
    projects: [5],
  },
  manufacturing: {
    challenges: ["خطوط إنتاج لا تتوقف طويلاً", "أسطح وصوامع ومعدات تحتاج صيانة دورية", "مساحة تخزين محدودة داخل المصنع"],
    approach: "نخطط لتركيبات قصيرة على مراحل حول الإنتاج، ونؤجر المعدات لفرق الصيانة الداخلية.",
    projects: [],
  },
};

const ar: P2 = {
  industry: {
    challengesTitle: "ما الذي يجعل الوصول صعباً هنا",
    approachTitle: "كيف نتعامل معه",
    servicesTitle: "خدمات لهذا القطاع",
    projectsTitle: "مشاريع ذات صلة",
    cta: "ناقش مشروعك",
    back: "كل القطاعات",
    items: arIndustries,
  },
  map: {
    title: "مواقع المشاريع",
    lead: "مكتبنا الرئيسي في الخبر. هذه المشاريع المنشورة التي نفذناها، حسب المنطقة.",
    headOffice: "المكتب الرئيسي",
    regions: [
      { id: "east", name: "المنطقة الشرقية", body: "مقر مكتبنا الرئيسي ومعظم مشاريعنا المنشورة، في البر والبحر." },
      { id: "central-west", name: "الوسطى والغربية", body: "الرياض وجدة ومكة والساحل الغربي." },
      { id: "north", name: "الشمال والمشاريع الكبرى", body: "تبوك ونيوم ومناطق التطوير الشمالية." },
    ],
    pins: en.map.pins.map((p) => ({
      ...p,
      name: { khobar: "الخبر", dammam: "الدمام", jubail: "الجبيل", "ras-tanura": "رأس تنورة", offshore: "الخليج العربي (بحري)", riyadh: "الرياض", jeddah: "جدة", yanbu: "ينبع", tabuk: "تبوك", neom: "نيوم" }[p.id]!,
    })),
    legendOffice: "مكتب",
    legendProject: "مشروع منجز",
    projectsIn: "المشاريع المنشورة في هذه المنطقة",
    none: "لا توجد مشاريع منشورة هنا بعد. اسألنا عن العمل في هذه المنطقة.",
    contact: "جهة الاتصال",
    contactValue: "المكتب الرئيسي، الخبر · 9200 16 980",
    ask: "اسأل عن هذه المنطقة",
  },
  shutdown: {
    title: "الإيقاف والصيانة الشاملة",
    lead: "في الصيانة الشاملة تكون السقالات أول من يدخل وآخر من يخرج. نخطط للوصول مع فريق الإيقاف لديك كي لا يصبح المسار الحرج.",
    capsTitle: "ما نقدمه لعملية الإيقاف",
    caps: [
      { verified: true, name: "سقالات الإيقاف المخطط", body: "وصول مخطط وفق قائمة أعمالك، ومجهز حسب الوحدة وجبهة العمل قبل بدء الإيقاف." },
      { verified: true, name: "وصول للصيانة", body: "سقالات لفرق الفحص والإصلاح والصيانة في المصانع العاملة والمتوقفة." },
      { verified: true, name: "دعم العزل الصناعي", body: "إزالة العزل وإعادته مخططة مع الوصول، ضمن العقد نفسه." },
      { verified: true, name: "تخطيط المواد والمعدات", body: "قوائم المواد والتوريد ومساحات التخزين نخططها معك قبل التعبئة." },
      { verified: false, name: "تعبئة القوى العاملة", body: "" },
      { verified: false, name: "تعديلات الوصول السريعة", body: "" },
      { verified: false, name: "عمليات متعددة الورديات", body: "" },
      { verified: false, name: "الوصول في الحالات الطارئة", body: "" },
    ],
    stepsTitle: "كيف نخطط للصيانة الشاملة",
    steps: [
      { name: "تثبيت النطاق", body: "نحوّل قائمة أعمالك إلى قائمة وصول، وحدة بوحدة." },
      { name: "المسح والتصميم", body: "نتجول في الوحدات ونصمم الوصول لكل جبهة عمل." },
      { name: "التجهيز المسبق", body: "تُورَّد المواد وتُجهّز حسب جبهة العمل قبل بدء الإيقاف." },
      { name: "تركيب وفحص ووسم", body: "يُركّب الوصول حسب أولوياتك، ويُفحص ويُوسم قبل التسليم." },
      { name: "تعديل وفك", body: "نعدّل الوصول مع نتائج الفحص، ثم نخلي الوحدات لإعادة التشغيل." },
    ],
    formTitle: "ناقش عملية الإيقاف القادمة",
    formLead: "أخبرنا عن المنشأة والفترة والنطاق. سيؤكد فريقنا الاستلام خلال يوم عمل واحد ويرتب مكالمة تخطيط.",
    blog: "اقرأ: 7 قرارات وصول قبل الصيانة الشاملة",
  },
  vision: {
    title: "رؤية 2030 والمحتوى المحلي",
    lead: "نبني الوصول للمشاريع التي تغيّر المملكة، وندرّب الكوادر السعودية التي تبنيها.",
    items: [
      { verified: true, name: "تدريب الكفاءات السعودية", body: "يعلّم برنامج التدريب والسلامة لدينا العمل الآمن على ارتفاع وفق معايير CISRS وONSAC المعترف بها." },
      { verified: true, name: "المساهمة في البنية التحتية السعودية", body: "وصول لمشاريع الطاقة والصناعة والتجارة والترفيه في المنطقة الشرقية وخارجها." },
      { verified: false, name: "السعودة", body: "" },
      { verified: false, name: "التدريب المهني", body: "" },
      { verified: false, name: "الموردون المحليون والمشتريات", body: "" },
      { verified: false, name: "أداء اكتفاء", body: "" },
      { verified: false, name: "نقل المعرفة", body: "" },
      { verified: false, name: "المسؤولية البيئية", body: "" },
    ],
    careers: "ابنِ مسيرتك مع RGS",
    training: "خدمة التدريب لدينا",
  },
  faqTitle: "أسئلة شائعة",
  galleryTitle: "أمثلة على هذا العمل",
  datasheet: "حمّل النشرة الفنية",
  inlineTitle: "اسأل عن هذه الخدمة",
  faqs: {
    scaffolding: [
      { q: "هل تصممون السقالة أم تركّبونها فقط؟", a: "الاثنين معاً. نمسح الموقع ونصمم السقالة للعمل والحمل، ثم نركّبها ونفحصها ونسِمها ونفكها لاحقاً." },
      { q: "ما أنظمة السقالات التي تستخدمونها؟", a: "السقالات النظامية حيث تهم السرعة والتكرار، وسقالات الأنابيب والوصلات حيث الهندسة معقدة. نختار لكل جبهة عمل." },
      { q: "من يفحص السقالة؟", a: "يفحص مفتشونا المؤهلون كل سقالة ويسِمونها قبل الاستخدام، ويعيدون فحصها وفق متطلبات موقعك." },
    ],
    waterproofing: [
      { q: "ما الأسطح التي تعزلونها مائياً؟", a: "الأسطح والمنصات والأقبية والمناطق الرطبة والمنشآت الحاوية للمياه. نحدد النظام بعد فحص السطح." },
      { q: "هل تجهزون السطح؟", a: "نعم. تجهيز السطح جزء من النطاق، لأن معظم حالات فشل العزل تبدأ بتجهيز سيئ." },
      { q: "هل تعملون في مبانٍ مأهولة؟", a: "نعم. نقسّم العمل على مراحل ليبقى المبنى قيد الاستخدام." },
    ],
    insulation: [
      { q: "ماذا تعزلون؟", a: "الأنابيب والأوعية والخزانات والمعدات في المنشآت الصناعية، للخدمة الساخنة والباردة وحماية الأفراد." },
      { q: "هل توردون الكسوة أيضاً؟", a: "نعم. نركّب العزل وكسوته الواقية نطاقاً واحداً." },
      { q: "هل يمكن الجمع بين العزل والسقالات؟", a: "نعم. التخطيط للوصول والعزل معاً يمنع الانتظار بين الحِرف." },
    ],
    "mast-climbers": [
      { q: "متى تكون منصة الصاري أفضل من السقالات؟", a: "في الواجهات العالية، حيث تنقل المنصة الفرق والمواد أسرع وبمواد أقل من السقالات الكاملة." },
      { q: "صاري واحد أم صاريان؟", a: "يعتمد على طول الواجهة والحمل. نوصي بالتكوين بعد مراجعة واجهاتك." },
      { q: "هل توفرون مشغلين؟", a: "اسألنا. يمكننا التوريد والتركيب ودعم المنصات طوال مدة العمل." },
    ],
    hoists: [
      { q: "رافعة ركاب أم مواد؟", a: "نوفر النوعين. يعتمد الاختيار على ما يجب نقله وتكراره والطوابق المطلوبة." },
      { q: "من يركّب الرافعة ويثبتها؟", a: "يركّب فريقنا الرافعة وتثبيتاتها بالمبنى، ثم يفحصها قبل الاستخدام." },
      { q: "هل ترتفع الرافعة مع المبنى؟", a: "نعم. يمكن تمديد الصواري مع ارتفاع المنشأة." },
    ],
    shoring: [
      { q: "ماذا تدعم الدعامات؟", a: "البلاطات والكمرات والمنشآت أثناء صب الخرسانة والأعمال المؤقتة الأخرى." },
      { q: "هل تخططون مخطط الدعامات؟", a: "نعم. كل مخطط يُعد حسب هندسة المشروع والأحمال وتسلسل الصب." },
      { q: "هل يمكن استئجار الدعامات؟", a: "نعم. الدعامات والأبراج والإطارات متاحة في كتالوج التأجير." },
    ],
    cradles: [
      { q: "فيمَ تُستخدم السلال؟", a: "تركيب الواجهات وتنظيفها ودهانها وصيانتها حيث لا يكون الوصول الأرضي عملياً." },
      { q: "هل تركّبون نظام التعليق؟", a: "نعم. نركّب السلة ونظام تعليقها ونفحصهما وندعمهما." },
      { q: "مؤقتة أم دائمة؟", a: "نوفر السلال لمشاريع البناء والصيانة. اسألنا عن مبناك." },
    ],
    "v-deck": [
      { q: "ما هي V-Deck؟", a: "سطح عمل معلّق يوفر منصة كاملة حيث لا تصل السقالات المرتكزة على الأرض، مثل أسفل الأسطح البحرية." },
      { q: "أين تُستخدم؟", a: "المنصات البحرية والمنشآت البحرية والجسور والمناطق الأخرى بلا دعم أرضي." },
      { q: "كيف تُركّب؟", a: "تُعلّق من المنشأة أعلاها ويركّبها فريق مدرّب وفق طريقة مخططة." },
    ],
    rental: [
      { q: "هل يمكنني الاستئجار دون تركيب؟", a: "نعم. كوّن قائمة في كتالوج التأجير وسنؤكد التوفر والسعر." },
      { q: "هل توصلون إلى الموقع؟", a: "نعم. تُسلَّم المعدات إلى الموقع معدودة وموسومة." },
      { q: "هل يمكنني الشراء بدل الاستئجار؟", a: "اسأل فريقنا. نؤجر ونبيع ونقدّم التأجير طويل الأجل لمعدات مختارة." },
    ],
    training: [
      { q: "لمن هذا التدريب؟", a: "فنيو السقالات والمشرفون وكل من يعمل على ارتفاع في مواقعك." },
      { q: "ما المعايير التي تتبعونها؟", a: "يتبع تدريب فنيي السقالات لدينا برنامجي CISRS وONSAC." },
      { q: "هل يمكنكم التدريب في موقعنا؟", a: "اسألنا عن التدريب الميداني لفرقك." },
    ],
  },
  enquiry: {
    title: "طرق أخرى للبدء",
    lead: "لست جاهزاً لعرض سعر بعد؟ اختر ما تحتاجه وسنتولى الباقي.",
    types: {
      survey: { name: "اطلب مسحاً للموقع", line: "نزور موقعك ونوصي بحل الوصول المناسب." },
      tender: { name: "ادعُ RGS إلى مناقصة", line: "أرسل تفاصيل المناقصة وموعدها النهائي." },
      consult: { name: "استشارة فنية", line: "تحدث مع مهندس عن مشكلة وصول صعبة." },
      availability: { name: "تحقق من توفر المعدات", line: "أخبرنا بما تحتاجه ومتى." },
      shutdown: { name: "خطط لعملية إيقاف", line: "تخطيط الوصول لصيانتك الشاملة." },
    },
    fields: {
      site: "موقع العمل",
      date: "التاريخ المفضل",
      tenderRef: "رقم المناقصة",
      deadline: "الموعد النهائي للتقديم",
      topic: "بماذا نساعدك؟",
      equipment: "المعدات والكميات",
      period: "مدة الاستئجار",
      plant: "المصنع أو المنشأة",
      window: "فترة الإيقاف",
      scope: "النطاق وقائمة الأعمال",
    },
    send: "أرسل",
    sent: "شكراً {name}. رقمك المرجعي {ref}. سيؤكد فريقنا استلام طلبك خلال يوم عمل واحد ويوضح الخطوات التالية.",
    failed: "تعذّر الإرسال الآن. اتصل على 920016980 أو استخدم واتساب.",
  },
  docs: {
    title: "مستندات الشركة",
    lead: "مستندات محدّثة لفرق العطاءات والمشتريات لديك.",
    items: [
      { id: "profile", name: "ملف الشركة", file: "" },
      { id: "equipment", name: "كتالوج المعدات", file: "" },
      { id: "rental", name: "كتالوج معدات التأجير", file: "" },
      { id: "hse", name: "بيان قدرات الصحة والسلامة", file: "" },
      { id: "engineering", name: "بيان القدرات الهندسية", file: "" },
      { id: "portfolio", name: "ملف مراجع المشاريع", file: "" },
    ],
    datasheets: {},
  },
  portal: {
    title: "بوابة العملاء",
    lead: "مكان واحد لمشاريعك مع RGS: السقالات والفحوصات والتقدم والمستندات.",
    badge: "نسخة تجريبية متاحة",
    open: "افتح بوابة العملاء",
    demoNote: "البوابة حالياً نسخة تجريبية ببيانات نموذجية. سيُنشئ لك مسؤول مشروعك في RGS حساباً عند الإطلاق.",
    featuresTitle: "ما تقدمه",
    features: [
      { name: "تقدم المشروع", body: "تابع حالة كل سقالة وجبهة عمل." },
      { name: "سجلات الفحص", body: "حمّل شهادات الفحص وسجلات التسليم." },
      { name: "بطاقات QR للسقالات", body: "امسح البطاقة في الموقع لترى حالة السقالة وسجل فحصها." },
      { name: "الطلبات", body: "اطلب تعديلات أو صيانة أو وصولاً جديداً." },
      { name: "إدارة التأجير", body: "تابع المعدات المؤجرة والمرتجعات ومواعيد الإنهاء." },
      { name: "المستندات والفواتير", body: "مستندات المشروع وحالة الفواتير في مكان واحد." },
    ],
    notify: "تريد حساباً لمشروعك؟ أخبرنا وسنجهزه لك.",
    notifyCta: "تواصل معنا",
  },
};

export const getP2 = (locale: "en" | "ar"): P2 => (locale === "ar" ? ar : en);

/** Address of the client portal (currently the demo build). Override with NEXT_PUBLIC_CLIENT_PORTAL_URL; empty hides the login links. */
export const CLIENT_PORTAL_URL = process.env.NEXT_PUBLIC_CLIENT_PORTAL_URL || "https://rgs-portal-demo.vercel.app/login";
