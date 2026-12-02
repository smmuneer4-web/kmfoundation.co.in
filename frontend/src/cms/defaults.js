import * as C from "../data/content";

const km = (n) => `/km/${n}`;
let n = 0;
const s = (type, data, visible = true) => ({ id: `d${++n}`, type, visible, data });

const contactBlock = () =>
  s("contactBlock", {
    eyebrow: "CONTACT WITH US",
    title: "Contact for Abroad Admissions",
    tag: "Banglore",
    text: C.FILLER,
    image: km("licensed-image-1.png"),
    address: C.CONTACT.address,
    email: C.CONTACT.email,
    phones: [C.CONTACT.phone1, C.CONTACT.phone2],
    branches: C.CONTACT.branches,
    formTitle: "Request a Appointment",
  });
const logos = (title = "AFFILIATED COLLEGES") => s("logos", { title, logos: C.COLLEGE_LOGOS.map(km) });
const testimonial = (name = "Akbar Ali") => s("testimonial", { quote: C.TESTIMONIAL, name, image: km("88b2c6e631d49ba71bf78403b96ec1a0.png") });
const services = (abroadImg, domesticImg, tab) =>
  s("services", {
    eyebrow: "OUR TOP SERVICES",
    title: "We Offers Citizenship & Immigration Services",
    cards: [
      { title: "Abroad Admissions", text: C.CARD_TEXT, image: km(abroadImg), link: "/abroad-admissions", tab },
      { title: "Domestic Admissions", text: C.CARD_TEXT, image: km(domesticImg), link: "/domestic-admission", tab: false },
    ],
  });
const stats = () => s("stats", { background: km("Group-234-3.png"), images: C.STATS_IMAGES.map(km) });
const hero = (title, crumb, img) => s("pageHero", { title, crumb, image: km(img) });
const tiles = (list) => s("tiles", { eyebrow: "", title: "", cards: list.map(([t, img]) => ({ title: t, text: C.CARD_TEXT, image: km(img) })) });
const YEAH = "yeah-full-length-view-travel-couple-rejoicing-while-holding-their-passport-tickets-standing-airport-hall-before-their-journey-stock-photo-1.png";
const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const counts = {};
export const BLOG_SLUGS = C.BLOG_POSTS.map((p) => {
  const b = slugify(p.title);
  counts[b] = (counts[b] || 0) + 1;
  return counts[b] > 1 ? `${b}-${counts[b]}` : b;
});
const posts = (list) => list.map((p, i) => ({ title: p.title, author: "Nikesh Sharma", image: km(p.img), link: `/blog/${BLOG_SLUGS[i]}` }));
const articles = () =>
  C.BLOG_POSTS.map((p, i) => ({ slug: BLOG_SLUGS[i], title: p.title, author: "Nikesh Sharma", date: "", image: km(p.img), excerpt: "", body: C.FILLER, link: `/blog/${BLOG_SLUGS[i]}` }));
const COURSE_TEXT = {
  mbbs: "KM Foundation helps students who want to study MBBS abroad, from choosing the right country and university to application assistance, scholarships, interview training, visa and travel support and help after arrival. Book an appointment with our team to talk through your options.",
};
const coursePage = (key, title, img) => [
  hero(title, `SERVICES / Abroad Admissions / ${title}`, "Group-213.jpg"),
  s("about", { eyebrow: "Abroad Admissions", title, subtitle: "", text: COURSE_TEXT[key] || C.ABROAD_TEXT, image: km(img), imageRight: true, buttonText: "Book an Appointment", buttonLink: "/contact-us" }),
  tiles(C.ABROAD_SERVICES),
  s("showcase", { eyebrow: "Our countries list", title: "List of Country\nwe provide", image: km("Group-238-3.png") }),
  testimonial("Anna Jain"),
  contactBlock(),
  logos(),
];

const LEGAL_SECTIONS = [
  ["Accuracy", "Although care has been taken in preparing the information contained in this document, Kmfoundation does not and cannot guarantee the accuracy thereof. Anyone using the information does so at their risk and shall be deemed to indemnify Kmfoundation from any and all injury or damage arising from such use."],
  ["Safety", "The Company does not warrant that use of the Website will be free from virus contamination. Users are advised to take adequate precautions to protect their equipment from such contamination. The Company provides external links as a service to users of its web site but does not accept responsibility for, or endorse the content or condition of, any linked site."],
  ["Completeness Of Information", "Every effort is made to ensure information on this web site is up to date. However, Kmfoundation gives no warranty and accepts no responsibility for the completeness of the material; reserves the right at any time to make changes as it deems appropriate. No reliance should be made on the material. University details given on the website must be checked with the related university."],
  ["Data Submission", "Kmfoundation does not want to receive confidential or proprietary information from you through our website. Any material, information or other communication you may transmit or post to the website will be considered non-confidential and non proprietary. Kmfoundation and its designees will be free to copy, disclose, distribute, incorporate or otherwise use the communications in all data, images, sounds, text and other things embodied therein for any and all commercial or non-commercial purposes. You are prohibited from posting or transmitting to or from the site any unlawful, threatening, libelous, defamatory, obscene, pornographic, or other material that would violate any law. Information submitted/ contained on this website will be property of Kmfoundation and the Company reserves the right to use it for but not limited to Advising, Promotions and Events Subscriptions and Newsletters and Job Opportunities."],
  ["Copyright", "Kmfoundation claims copyright ownership of all material on this web site, unless expressly stated otherwise."],
  ["Variation of the Agreement", "antamonica reserves the right to change the terms, conditions and notices under which the Website is offered. Kmfoundation and the hosts of this site hereby exclude liability for any claims, losses, demands or damages of any kind whatsoever with respect to any information and/or services provided on our website including but not limited to direct, indirect, incidental or consequential loss or damages, compensatory damages or loss of profits or data whether based on a breach of contract or warranty, delict or tort (including negligence), product liability or otherwise."],
].map(([title, body]) => ({ title, body }));
const LEGAL_INTRO =
  "The contents of this web site are the property of Kmfoundation and are protected under the copyright laws. It is prohibited to capture, reproduce or reuse the contents of this site for commercial purposes. It is prohibited to capture, reproduce or reuse the contents of this site for offline distribution. Questions regarding use of this site for any reason other than academic program searching should be directed to the company:";

export const DEFAULT_SETTINGS = {
  ticker: C.TICKER,
  logo: km("KM-Logo-1024x246.png"),
  footerLogo: km("km-logos-300x70.png"),
  facebook: C.SOCIAL.facebook,
  instagram: C.SOCIAL.instagram,
  linkedin: C.SOCIAL.linkedin,
  youtubeChannelId: "UC_3hNVLbxSMIqCZyw1rHbCA",
  whatsapp: C.CONTACT.whatsapp,
  tollFree: C.CONTACT.tollFree,
  email: C.CONTACT.email,
  address: "H. Office: No. : 692, 5th Floor, KAY AAR IVY Building, 6th A Cross Rd, Koramangala 3rd Block, Bengaluru, Karnataka – 560034",
  hours: C.CONTACT.hours,
  footerAbout: "KM Foundation was formed in the year of 2010 and has evolved to become one of the most trusted organizations in India.",
  copyright: "Copyright © 2025 KM Foundation. All Rights Reserved.",
};

export const DEFAULT_PAGES = {
  home: [
    s("hero", {
      title: "Your career depends on the course that you choose",
      subtitle: "We offer complete assistance in finding top-rated universities and career-promising courses for your bright future",
      videoUrl: "",
      images: [km("Group-2088.png"), km("Group-2155.jpg"), km("3e4138bff4fd9eedf09a393bde1deaa7-scaled.jpg")],
      buttonText: "",
      buttonLink: "",
    }),
    s("about", { eyebrow: "GET TO KNOW", title: "WHO WE ARE", subtitle: "We have the most qualified instructors in your hometown.", text: C.ABOUT_TEXT, image: km("Group-233-3.png"), imageRight: false, buttonText: "Discover More", buttonLink: "/about-us" }),
    services("Group-2599.png", "Group-25898.png", false),
    s("benefits", { eyebrow: "OUR BENEFITS LIST", title: "Most Trusted Visa & Immigration", items: C.BENEFITS, image: km("Group-301.png"), sideText: "Exploring Around The Globe", showVideo: true }),
    s("gallery", { useYoutube: true, title: "Our YouTube Videos", background: km("Group-247.png"), images: ["Group-246-1.png", "Group-247-1.png", "Group-248-1.png", "Group-249-1.png"].map(km) }),
    testimonial(),
    s("blogGrid", { eyebrow: "NEWS AND BLOGS", title: "Latest News & Articles From the Blog", posts: posts(C.HOME_POSTS) }),
    contactBlock(),
    logos(),
  ],
  about: [
    hero("About us", "ABOUT US", "student-red-gown.png"),
    s("about", { eyebrow: "Get to know", title: "WHO WE ARE", subtitle: "We have the most qualified instructors in your hometown.", text: C.ABOUT_TEXT, image: km("Group-233-2.png"), imageRight: false, buttonText: "Discover more", buttonLink: "/sevices" }),
    s("purpose", { eyebrow: "OUR PURPOSE", title: "Inspiring The Future", icon: km("Group-98-1.jpg"), items: [{ title: "Vision", text: C.VISION }, { title: "Mission", text: C.MISSION }], image: km("Group-96-2.png") }),
    services(YEAH, "Group-213.png", true),
    stats(),
    s("cta", { icon: km("Group-159.png"), title: "Most Trusted Visa & Immigration Agency!", buttonText: "Discover more", buttonLink: "/contact-us" }),
    s("faq", { eyebrow: "COMMON FAQS", title: "Frequently Asked Questions?", items: C.FAQS.map((q) => ({ q, a: C.FAQ_ANSWER })) }),
    testimonial(),
  ],
  services: [
    hero("Services", "SERVICES", "WhatsApp-Image-2025-03-08-at-4.31.11-PM.jpeg"),
    services(YEAH, "Group-213.png", true),
    s("imageStrip", { title: "AFFLIATED COLLEGES", image: km("Frame-5-1024x54.jpg") }),
    stats(),
    s("checklist", { eyebrow: "OUR SUPPORT", title: "Post-Arrival Services", image: km("WhatsApp-Image-2025-03-05-at-4.59.27-PM.jpeg"), items: C.POST_ARRIVAL }),
    testimonial(),
  ],
  abroad: [
    hero("Abroad Admissions", "SERVICES/Abroad Admissions", "Group-213.jpg"),
    s("about", { eyebrow: "", title: "Abroad Admissions", subtitle: "", text: C.ABROAD_TEXT, image: km("image-8.png"), imageRight: true, buttonText: "", buttonLink: "" }),
    s("services", { eyebrow: "", title: "", cards: [
      { title: "MBBS Abroad", text: C.CARD_TEXT, image: km("Group-236-3.png"), link: "/mbbs-abroad", tab: false },
      { title: "Study Abroad", text: C.CARD_TEXT, image: km("Group-237-2.png"), link: "/study-abroad", tab: false },
    ] }),
    tiles(C.ABROAD_SERVICES),
    s("showcase", { eyebrow: "Our countries list", title: "List of Country\nwe provide", image: km("Group-238-3.png") }),
    testimonial("Anna Jain"),
    contactBlock(),
    logos(),
  ],
  domestic: [
    hero("Domestic Admissions", "SERVICES / Domestic Admissions", "Group-218-1.jpg"),
    s("about", { eyebrow: "", title: "Domestic Admissions", subtitle: "", text: C.DOMESTIC_TEXT, image: km("education-high-school-teaching-university-people-concept-group-international-students-teacher-lecture-hall-3.png"), imageRight: true, buttonText: "", buttonLink: "" }),
    tiles(C.DOMESTIC_SERVICES),
    s("states", { eyebrow: "OUR STATES LIST", title: "States where we\nprovide services", text: C.STATE_TEXT, states: C.STATES.map((x) => ({ name: x.name, image: km(x.img) })) }),
    testimonial(),
    contactBlock(),
    logos(),
  ],
  careers: [
    hero("Careers", "Careers", "Group-220.jpg"),
    s("jobs", { title: "FIND YOUR CAREER @", highlight: "KM FOUNDATION", jobs: C.JOBS.map((j) => ({ title: j.title, location: j.location, image: km(j.img) })) }),
  ],
  blog: [hero("Blogs", "Blogs", "Group-231.png"), s("blogGrid", { eyebrow: "", title: "", posts: articles() })],
  mbbs: coursePage("mbbs", "MBBS Abroad", "Group-236-3.png"),
  studyabroad: coursePage("studyabroad", "Study Abroad", "Group-237-2.png"),
  contact: [
    hero("Contact us", "Contact us", "Group-232.jpg"),
    s("contactInfo", { eyebrow: "Contact With Us", title: "Feel Free To Get In\nTouch With Us", enquiries: [
      { label: "Student Enquiry :", value: "1800-123-3651", link: "tel:18001233651" },
      { label: "Business Enquiry :", value: "+918681000092", link: "tel:+918681000092" },
      { label: "Marketing Enquiry :", value: "+91 8681000092", link: "tel:+918681000092" },
    ] }),
    s("offices", {
      eyebrow: "CHECKOUT OUR LOCATION", title: "Our Consultancy Offices In World", offices: C.OFFICES,
      text: "There Are Many Variations Of Passages The Simply Free Text Available In The Market Majority Dolore Magna.",
      image: km("3d-rendering-modern-loft-office-lounge-co-working-space.png"),
      address: "H. Office: No. 692, 5th Floor, KAY AAR IVY Building, 6th A Cross Rd, Koramangala 3rd Block, Bengaluru, Karnataka - 560034",
      email: C.CONTACT.email, supportEmail: C.CONTACT.supportEmail, phone: C.CONTACT.phone2,
      hours: C.OFFICE_HOURS.map(([day, time]) => ({ day, time })),
    }),
  ],
  privacy: [s("legal", { title: "Privacy Policy", paragraphs: [LEGAL_INTRO, "KM Foundation Eductational Services", LEGAL_INTRO], sections: LEGAL_SECTIONS })],
  terms: [s("legal", { title: "Terms of use", paragraphs: [LEGAL_INTRO, "KM Foundation Eductational Services", "Email: executivedirector@info@kmfoundation.co.in", "In addition, none of the content of this website will form any part of any contract between us or constitutes an offer by us. Specific disclaimers may apply in addition to certain content or parts of the site."], sections: LEGAL_SECTIONS.map((x) => (x.title === "Completeness Of Information" ? { ...x, title: "Completeness of Information" } : x)) })],
};
