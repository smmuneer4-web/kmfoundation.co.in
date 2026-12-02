// Field kinds: text, textarea, image, video, link, bool, list (strings; of: "text"|"image"|"textarea"), items (objects; fields: [...])
const f = (key, label, kind = "text", extra = {}) => ({ key, label, kind, ...extra });

const CARD_FIELDS = [f("title", "Title"), f("text", "Text", "textarea"), f("image", "Image", "image")];

export const SECTION_SCHEMAS = {
  hero: {
    label: "Cinematic hero (video / images)",
    fields: [
      f("title", "Headline", "textarea"),
      f("subtitle", "Sub text", "textarea"),
      f("videoUrl", "Background video link (mp4 or YouTube) – leave empty to use images", "video"),
      f("images", "Background images (slow cinematic zoom) – best size: 1920 × 1080 px", "list", { of: "image" }),
      f("buttonText", "Button text (optional)"),
      f("buttonLink", "Button link", "link"),
    ],
    defaults: { title: "New headline", subtitle: "", videoUrl: "", images: ["/km/Group-2088.png"], buttonText: "", buttonLink: "" },
  },
  pageHero: {
    label: "Page banner",
    fields: [f("title", "Title"), f("crumb", "Breadcrumb text"), f("image", "Background image (best size: 1920 × 600 px, landscape)", "image")],
    defaults: { title: "Page title", crumb: "PAGE", image: "/km/Group-232.jpg" },
  },
  about: {
    label: "Image + text",
    fields: [
      f("eyebrow", "Small label"), f("title", "Title"), f("subtitle", "Red sub heading"), f("text", "Paragraph", "textarea"),
      f("image", "Image", "image"), f("imageRight", "Show image on the right", "bool"),
      f("buttonText", "Button text"), f("buttonLink", "Button link", "link"),
    ],
    defaults: { eyebrow: "", title: "New section", subtitle: "", text: "Write your text here.", image: "/km/Group-233-3.png", imageRight: false, buttonText: "", buttonLink: "" },
  },
  services: {
    label: "Large service cards",
    fields: [
      f("eyebrow", "Small label"), f("title", "Title"),
      f("cards", "Cards", "items", { fields: [...CARD_FIELDS, f("link", "Link", "link"), f("tab", "Show red icon tab", "bool")] }),
    ],
    defaults: { eyebrow: "", title: "Our services", cards: [{ title: "Card title", text: "", image: "/km/Group-2599.png", link: "", tab: false }] },
  },
  tiles: {
    label: "Service tiles grid",
    fields: [f("eyebrow", "Small label"), f("title", "Title"), f("cards", "Tiles", "items", { fields: CARD_FIELDS })],
    defaults: { eyebrow: "", title: "", cards: [{ title: "TILE TITLE", text: "", image: "/km/Group-139.jpg" }] },
  },
  benefits: {
    label: "Benefits over photo",
    fields: [f("eyebrow", "Small label"), f("title", "Title"), f("items", "Checklist", "list", { of: "text" }), f("image", "Background image", "image"), f("sideText", "Right side text"), f("showVideo", "Show YouTube video player (videos come from the channel in Site settings)", "bool")],
    defaults: { eyebrow: "OUR BENEFITS LIST", title: "Title", items: ["Item"], image: "/km/Group-301.png", sideText: "", showVideo: false },
  },
  gallery: {
    label: "Red band: photos or YouTube video list",
    fields: [f("useYoutube", "Show YouTube channel videos instead of photos", "bool"), f("title", "Title (video list)"), f("background", "Band background image", "image"), f("images", "Photos", "list", { of: "image" })],
    defaults: { useYoutube: false, title: "", background: "/km/Group-247.png", images: ["/km/Group-246-1.png"] },
  },
  testimonial: {
    label: "Testimonial",
    fields: [f("quote", "Quote", "textarea"), f("name", "Name"), f("image", "Photo", "image")],
    defaults: { quote: "Write the review here.", name: "Name", image: "/km/88b2c6e631d49ba71bf78403b96ec1a0.png" },
  },
  blogGrid: {
    label: "Blog / news cards",
    fields: [
      f("eyebrow", "Small label"), f("title", "Title"),
      f("posts", "Posts", "items", { fields: [
        f("title", "Title"), f("author", "Author"), f("image", "Image", "image"), f("link", "Link (used when no article URL name)", "link"),
        f("slug", "Article URL name (blog/…) – Blog page only; creates a full article page"), f("date", "Published date (YYYY-MM-DD)"),
        f("excerpt", "Short summary", "textarea"), f("body", "Article text (blank line = new paragraph)", "textarea"),
      ] }),
    ],
    defaults: { eyebrow: "NEWS AND BLOGS", title: "Latest News", posts: [{ title: "Post title", author: "Nikesh Sharma", image: "/km/Group-248.png", link: "/blog-page" }] },
  },
  contactBlock: {
    label: "Contact details + appointment form",
    fields: [
      f("eyebrow", "Small label"), f("title", "Title"), f("tag", "Red tag"), f("text", "Text", "textarea"), f("image", "Round photo", "image"),
      f("address", "Address", "textarea"), f("email", "Email"), f("phones", "Phone numbers", "list", { of: "text" }), f("branches", "Branches"), f("formTitle", "Form title"),
    ],
    defaults: { eyebrow: "CONTACT WITH US", title: "Contact us", tag: "", text: "", image: "/km/licensed-image-1.png", address: "", email: "", phones: [], branches: "", formTitle: "Request a Appointment" },
  },
  logos: {
    label: "Scrolling logos",
    fields: [f("title", "Title"), f("logos", "Logos", "list", { of: "image" })],
    defaults: { title: "AFFILIATED COLLEGES", logos: ["/km/image-6.png"] },
  },
  purpose: {
    label: "Purpose / vision list",
    fields: [f("eyebrow", "Small label"), f("title", "Title"), f("icon", "Icon", "image"), f("items", "Items", "items", { fields: [f("title", "Title"), f("text", "Text", "textarea")] }), f("image", "Side image", "image")],
    defaults: { eyebrow: "", title: "Title", icon: "/km/Group-98-1.jpg", items: [{ title: "Item", text: "" }], image: "/km/Group-96-2.png" },
  },
  stats: {
    label: "Stats images on red band",
    fields: [f("background", "Background image", "image"), f("images", "Stat images", "list", { of: "image" })],
    defaults: { background: "/km/Group-234-3.png", images: ["/km/Group-234.png"] },
  },
  cta: {
    label: "Red call-to-action banner",
    fields: [f("icon", "Icon", "image"), f("title", "Title"), f("buttonText", "Button text"), f("buttonLink", "Button link", "link")],
    defaults: { icon: "/km/Group-159.png", title: "Call to action", buttonText: "Contact us", buttonLink: "/contact-us" },
  },
  faq: {
    label: "FAQ accordion",
    fields: [f("eyebrow", "Small label"), f("title", "Title"), f("items", "Questions", "items", { fields: [f("q", "Question"), f("a", "Answer", "textarea")] })],
    defaults: { eyebrow: "COMMON FAQS", title: "Frequently Asked Questions?", items: [{ q: "Question?", a: "Answer." }] },
  },
  imageStrip: {
    label: "Title + wide image",
    fields: [f("title", "Title"), f("image", "Image", "image")],
    defaults: { title: "Title", image: "/km/Frame-5-1024x54.jpg" },
  },
  checklist: {
    label: "Checklist with image",
    fields: [f("eyebrow", "Small label"), f("title", "Title"), f("image", "Image", "image"), f("items", "Items", "list", { of: "text" })],
    defaults: { eyebrow: "", title: "Title", image: "", items: ["Item"] },
  },
  showcase: {
    label: "Centered heading + image",
    fields: [f("eyebrow", "Small label"), f("title", "Title", "textarea"), f("image", "Image", "image")],
    defaults: { eyebrow: "", title: "Title", image: "/km/Group-238-3.png" },
  },
  states: {
    label: "Selectable states / locations",
    fields: [f("eyebrow", "Small label"), f("title", "Title", "textarea"), f("text", "Text shown for each", "textarea"), f("states", "States", "items", { fields: [f("name", "Name"), f("image", "Icon", "image")] })],
    defaults: { eyebrow: "", title: "Title", text: "", states: [{ name: "Kerala", image: "/km/Group-144.jpg" }] },
  },
  jobs: {
    label: "Job openings",
    fields: [f("title", "Title"), f("highlight", "Red highlight"), f("jobs", "Jobs", "items", { fields: [f("title", "Job title"), f("location", "Location"), f("image", "Card image", "image")] })],
    defaults: { title: "FIND YOUR CAREER @", highlight: "KM FOUNDATION", jobs: [] },
  },
  contactInfo: {
    label: "Phone enquiries + contact form",
    fields: [f("eyebrow", "Small label"), f("title", "Title", "textarea"), f("enquiries", "Enquiry lines", "items", { fields: [f("label", "Label"), f("value", "Number"), f("link", "Link (tel:...)", "link")] })],
    defaults: { eyebrow: "Contact With Us", title: "Get in touch", enquiries: [] },
  },
  offices: {
    label: "Office locations tabs",
    fields: [
      f("eyebrow", "Small label"), f("title", "Title"), f("offices", "Office names", "list", { of: "text" }), f("text", "Text", "textarea"), f("image", "Image", "image"),
      f("address", "Address", "textarea"), f("email", "Email"), f("supportEmail", "Support email"), f("phone", "Phone"),
      f("hours", "Hours", "items", { fields: [f("day", "Day"), f("time", "Time")] }),
    ],
    defaults: { eyebrow: "", title: "Our offices", offices: ["Bengaluru"], text: "", image: "", address: "", email: "", supportEmail: "", phone: "", hours: [] },
  },
  legal: {
    label: "Document (title + paragraphs)",
    fields: [f("title", "Title"), f("paragraphs", "Intro paragraphs", "list", { of: "textarea" }), f("sections", "Sections", "items", { fields: [f("title", "Heading"), f("body", "Text", "textarea")] })],
    defaults: { title: "Title", paragraphs: [], sections: [] },
  },
  richText: {
    label: "Text block",
    fields: [f("eyebrow", "Small label"), f("title", "Title"), f("text", "Text", "textarea")],
    defaults: { eyebrow: "", title: "New text block", text: "Write your text here." },
  },
};

export const SETTINGS_FIELDS = [
  f("ticker", "Top bar news ticker"),
  f("logo", "Header logo", "image"),
  f("footerLogo", "Footer logo", "image"),
  f("facebook", "Facebook link", "link"),
  f("instagram", "Instagram link", "link"),
  f("linkedin", "LinkedIn link", "link"),
  f("youtubeChannelId", "YouTube channel ID (starts with UC…)"),
  f("youtubeVideoIds", "YouTube videos to show on the website (tick to select)", "videos"),
  f("whatsapp", "WhatsApp number (digits with country code)"),
  f("tollFree", "Toll free number"),
  f("email", "Email"),
  f("address", "Footer address", "textarea"),
  f("hours", "Opening hours"),
  f("footerAbout", "Footer about text", "textarea"),
  f("copyright", "Copyright line"),
];

export const PAGE_LIST = [
  ["home", "Home", "/"],
  ["about", "About us", "/about-us"],
  ["services", "Services", "/sevices"],
  ["abroad", "Abroad Admissions", "/abroad-admissions"],
  ["domestic", "Domestic Admission", "/domestic-admission"],
  ["careers", "Careers", "/careers"],
  ["blog", "Blog", "/blog-page"],
  ["contact", "Contact Us", "/contact-us"],
  ["privacy", "Privacy Policy", "/privacy"],
  ["terms", "Terms of use", "/terms-of-use"],
  ["mbbs", "MBBS Abroad", "/mbbs-abroad"],
  ["studyabroad", "Study Abroad", "/study-abroad"],
];

export const newId = () => `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
