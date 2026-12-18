import bcrypt from "bcryptjs";
import {
  BlogStatus,
  BoardRole,
  IssueType,
  PrismaClient,
  UserRole,
} from "@prisma/client";
import { BLOG_POSTS } from "./blog-data";

const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash("Admin@1234", 10);

  await prisma.user.upsert({
    where: { email: "admin@journal.org" },
    update: {
      fullName: "System Administrator",
      role: UserRole.SUPER_ADMIN,
      isActive: true,
    },
    create: {
      fullName: "System Administrator",
      email: "admin@journal.org",
      passwordHash: adminPasswordHash,
      role: UserRole.SUPER_ADMIN,
      specialization: "Journal Operations",
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "editor@bjddjournal.org" },
    update: {
      fullName: "Dr. Laxman K Gouda",
      role: UserRole.EDITOR_IN_CHIEF,
      isActive: true,
    },
    create: {
      fullName: "Dr. Laxman K Gouda",
      email: "editor@bjddjournal.org",
      passwordHash: adminPasswordHash,
      role: UserRole.EDITOR_IN_CHIEF,
      specialization: "Multidisciplinary Studies",
      isActive: true,
    },
  });

  const settings = [
    {
      key: "journal_title",
      value: "BODHIVRUKSHA JOURNAL OF DIVERSE DISCIPLINE",
      description: "Full official journal title",
    },
    {
      key: "journal_short_title",
      value: "BJDD Journal",
      description: "Journal short name",
    },
    {
      key: "journal_subtitle",
      value: "Bi-monthly Multilingual Academic Research Multidisciplinary",
      description: "Masthead tagline / subtitle",
    },
    { key: "issn_online", value: "3139-1486", description: "Online ISSN" },
    { key: "issn_print", value: "3139-9819", description: "Print ISSN" },
    { key: "impact_factor", value: "6.21", description: "Impact Factor" },
    { key: "estd_year", value: "2025", description: "ESTD Year" },
    {
      key: "contact_email",
      value: "editor@bjddjournal.org",
      description: "Official editorial email",
    },
    {
      key: "contact_phone",
      value: "+91 8600071634, +91 98903 82132",
      description: "Editorial office phone numbers",
    },
    {
      key: "office_address",
      value: "Mule Chawl, Dattawadi, Akurdi, Pune – 411033, Maharashtra, India",
      description: "Publisher address",
    },
    { key: "apc_inr", value: "₹900 INR", description: "APC Indian authors" },
    { key: "apc_usd", value: "$14 USD", description: "APC Foreign authors" },
    {
      key: "current_issue_label",
      value: "Volume 2, Issue 6 (November-December 2026)",
      description: "Current publication volume and period",
    },
    {
      key: "submission_deadline",
      value: "25th December 2026",
      description: "Last submission date",
    },
    {
      key: "publication_frequency",
      value: "Bi-Monthly (6 Issues Per Year)",
      description: "Publication schedule",
    },
    {
      key: "languages_accepted",
      value: "English, Hindi, Marathi",
      description: "Supported manuscript languages",
    },
  ];

  for (const setting of settings) {
    await prisma.journalSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value, description: setting.description },
      create: setting,
    });
  }

  await prisma.announcement.deleteMany({});
  await prisma.announcement.create({
    data: {
      text: '*** Important Announcement: Call for Papers! Submissions are now open for the upcoming issue. Please visit the "Submit Paper" section to learn more. ***',
      ctaLabel: "Submit Paper",
      ctaUrl: "/submit-paper",
      isActive: true,
    },
  });

  await prisma.downloadTemplate.deleteMany({});
  await prisma.downloadTemplate.createMany({
    data: [
      {
        title: "Manuscript Paper Format",
        fileType: "DOCX",
        fileUrl: "/templates/paper-format.docx",
      },
      {
        title: "Copyright Transfer Form",
        fileType: "PDF",
        fileUrl: "/templates/copyright-form.pdf",
      },
      {
        title: "Author Undertaking Form",
        fileType: "PDF",
        fileUrl: "/templates/undertaking-form.pdf",
      },
    ],
  });

  const subjectAreas = [
    {
      name: "Multidisciplinary Studies",
      code: "MULTI",
      description:
        "Cross-disciplinary empirical studies, policy synthesis, and integrated research.",
      displayOrder: 1,
    },
    {
      name: "Social Sciences",
      code: "SOC-SCI",
      description:
        "Sociology, political science, public administration, and development studies.",
      displayOrder: 2,
    },
    {
      name: "Humanities",
      code: "HUM",
      description:
        "History, philosophy, linguistics, and English, Hindi & Marathi literature.",
      displayOrder: 3,
    },
    {
      name: "Commerce & Management",
      code: "COM-MGT",
      description:
        "Accounting, finance, marketing, HR, and entrepreneurship studies.",
      displayOrder: 4,
    },
    {
      name: "Economics",
      code: "ECO",
      description:
        "Microeconomics, macroeconomics, rural economy, and financial inclusion.",
      displayOrder: 5,
    },
    {
      name: "Education",
      code: "EDU",
      description:
        "Pedagogy, NEP 2020 implementation, curriculum design, and EdTech.",
      displayOrder: 6,
    },
    {
      name: "Arts",
      code: "ARTS",
      description:
        "Visual arts, performing arts, Indian classical traditions, and cultural heritage.",
      displayOrder: 7,
    },
    {
      name: "Science & Technology",
      code: "SCI-TECH",
      description:
        "Physical sciences, computer science, AI, engineering, and applied innovation.",
      displayOrder: 8,
    },
    {
      name: "Law",
      code: "LAW",
      description:
        "Constitutional law, intellectual property rights, cyber law, and jurisprudence.",
      displayOrder: 9,
    },
    {
      name: "Agriculture",
      code: "AGRI",
      description:
        "Agronomy, soil science, sustainable farming, and horticulture.",
      displayOrder: 10,
    },
    {
      name: "Medicine",
      code: "MED",
      description:
        "Public health, clinical sciences, Ayurveda, pharmacy, and allied health.",
      displayOrder: 11,
    },
    {
      name: "Environmental Studies",
      code: "ENV",
      description:
        "Climate resilience, biodiversity, ecology, and sustainable development.",
      displayOrder: 12,
    },
    {
      name: "Hindi & Marathi Literature",
      code: "LIT-DEV",
      description:
        "हिन्दी एवं मराठी साहित्य, भाषाविज्ञान, और तुलनात्मक अध्ययन।",
      displayOrder: 13,
    },
    {
      name: "Psychology & Behavioral Studies",
      code: "PSY",
      description:
        "Cognitive psychology, counseling, and organizational behavior.",
      displayOrder: 14,
    },
    {
      name: "Library & Information Science",
      code: "LIS",
      description:
        "Digital libraries, scientometrics, and knowledge management.",
      displayOrder: 15,
    },
    {
      name: "Mass Communication & Journalism",
      code: "MCJ",
      description:
        "Digital media ethics, journalism, and development communication.",
      displayOrder: 16,
    },
    {
      name: "Life Sciences & Biotechnology",
      code: "BIO",
      description:
        "Botany, zoology, microbiology, and molecular biotechnology.",
      displayOrder: 17,
    },
    {
      name: "Mathematics & Statistics",
      code: "MATH",
      description:
        "Applied mathematics, statistical modeling, and data analytics.",
      displayOrder: 18,
    },
  ];

  for (const area of subjectAreas) {
    await prisma.subjectArea.upsert({
      where: { name: area.name },
      update: area,
      create: area,
    });
  }

  await prisma.faq.deleteMany({});
  await prisma.faq.createMany({
    data: [
      {
        category: "Submission & Languages",
        question: "Which languages are accepted for manuscript submission?",
        answer:
          "We publish in English, Hindi, and Marathi. Other regional languages may be considered with prior editorial approval.",
        displayOrder: 1,
      },
      {
        category: "Submission & Languages",
        question: "What document format and word length are required?",
        answer:
          "Submit in .doc or .docx format (MS Word); PDF is not accepted. Research Articles: 3000–5000 words, Review Papers: up to 5000 words, Short Communications: 1000–1500 words.",
        displayOrder: 2,
      },
      {
        category: "Peer Review & Plagiarism",
        question: "What is the plagiarism limit and review timeline?",
        answer:
          "Submissions must be original and unpublished with plagiarism not exceeding 6% (≤6%). Double-blind peer review takes 7–15 days, final acceptance 15–25 days, and online publication 2–5 days after acceptance.",
        displayOrder: 3,
      },
      {
        category: "Processing Charges (APC)",
        question: "What are the Paper Processing Charges?",
        answer:
          "Indian Authors: ₹900 INR (Optional DOI: ₹300 INR). International Authors: $14 USD (Optional DOI: $5 USD). Standard fee covers up to 10 pages and up to 5 authors, inclusive of Online Publication & E-Certificate.",
        displayOrder: 4,
      },
      {
        category: "Processing Charges (APC)",
        question: "How and when is the processing fee paid?",
        answer:
          "Fees are payable only after manuscript acceptance via UPI, Bank Transfer, Google Pay, PhonePe, or Paytm. Payment instructions are emailed upon acceptance.",
        displayOrder: 5,
      },
    ],
  });

  await prisma.visitorMetric.upsert({
    where: { key: "total_visitors" },
    update: {},
    create: { key: "total_visitors", count: 42500 },
  });

  const currentYear = new Date().getFullYear();
  await prisma.idSequence.upsert({
    where: { year: currentYear },
    update: {},
    create: { year: currentYear, lastNumber: 5 },
  });

  // DEMO ARCHIVE (sample volumes/issues/articles). This block DELETES every
  // volume, issue and article, so it is opt-in and is refused when the real
  // journal archive (paper IDs starting "BJDD") has been imported.
  // Import the real archive with: npm run db:archive
  const realArchiveCount = await prisma.article.count({
    where: { paperId: { startsWith: "BJDD" } },
  });
  if (process.env.SEED_DEMO_ARCHIVE !== "true") {
    console.log("Skipping demo archive (set SEED_DEMO_ARCHIVE=true to seed sample issues/articles).");
  } else if (realArchiveCount > 0) {
    console.warn(
      `Refusing to seed demo archive: ${realArchiveCount} real BJDD articles exist and would be deleted.`
    );
  } else {
    await prisma.articleAuthor.deleteMany({});
    await prisma.article.deleteMany({});
    await prisma.issue.deleteMany({});
    await prisma.volume.deleteMany({});

    const vol1 = await prisma.volume.create({
      data: { volumeNumber: 1, publicationYear: 2025, title: "Volume 1 (2025)" },
    });

    const vol2 = await prisma.volume.create({
      data: { volumeNumber: 2, publicationYear: 2026, title: "Volume 2 (2026)" },
    });

    const archiveIssue = await prisma.issue.create({
      data: {
        volumeId: vol1.id,
        issueNumber: 5,
        issueType: IssueType.REGULAR,
        periodLabel: "September-October 2025",
        isCurrentIssue: false,
        publishedAt: new Date("2025-10-30T10:00:00Z"),
      },
    });

    const specialIssue = await prisma.issue.create({
      data: {
        volumeId: vol2.id,
        issueNumber: 4,
        issueType: IssueType.SPECIAL_CONFERENCE,
        periodLabel: "Special Issue: NEP 2020 & Digital Pedagogy (July 2026)",
        isCurrentIssue: false,
        publishedAt: new Date("2026-07-20T10:00:00Z"),
      },
    });

    const currentIssue = await prisma.issue.create({
      data: {
        volumeId: vol2.id,
        issueNumber: 6,
        issueType: IssueType.REGULAR,
        periodLabel: "November-December 2026",
        submissionDeadline: new Date("2026-12-25T23:59:59Z"),
        isCurrentIssue: true,
        publishedAt: new Date("2026-11-15T10:00:00Z"),
      },
    });

    const sampleArticles = [
      {
        issueId: currentIssue.id,
        serialNumber: 1,
        paperId: "JRN-2026-00001",
        registrationId: "RID2026JRN001",
        title:
          "Federated Learning Approaches for Privacy-Preserving Rural Healthcare Diagnostics in India",
        slug: "federated-learning-rural-healthcare-diagnostics-india",
        abstract:
          "Rural primary health centers across India generate fragmented clinical records that rarely benefit from centralized artificial intelligence models due to strict patient privacy mandates. This paper evaluates a lightweight federated learning architecture achieving 91.4% diagnostic accuracy.",
        keywords: [
          "Federated Learning",
          "Rural Healthcare",
          "Privacy Preservation",
          "Edge AI",
        ],
        doi: "10.5281/zenodo.23919537",
        publishedPdfUrl: "/templates/copyright-form.pdf",
        pageRange: "1–10",
        viewCount: 342,
        downloadCount: 128,
        publishedAt: new Date("2026-11-18T08:00:00Z"),
        authors: [
          {
            authorOrder: 1,
            isCorresponding: true,
            fullName: "Dr. Aarav Kulkarni",
            designation: "Associate Professor",
            institution: "COEP Technological University, Pune",
          },
          {
            authorOrder: 2,
            isCorresponding: false,
            fullName: "Prof. Sneha Joshi",
            designation: "Assistant Professor",
            institution: "MIT World Peace University, Pune",
          },
        ],
      },
      {
        issueId: currentIssue.id,
        serialNumber: 2,
        paperId: "JRN-2026-00002",
        registrationId: "RID2026JRN002",
        title:
          "राष्ट्रीय शिक्षा नीति 2020 के परिप्रेक्ष्य में उच्च शिक्षा में भारतीय भाषाओं का डिजिटल सशक्तिकरण",
        slug: "nep-2020-indian-languages-digital-empowerment-hindi",
        abstract:
          "राष्ट्रीय शिक्षा नीति 2020 बहुभाषिकता और मातृभाषा आधारित शिक्षण पर विशेष बल देती है। यह शोध पत्र उच्च शिक्षा संस्थानों में हिन्दी और अन्य भारतीय भाषाओं के डिजिटल संसाधनों का विश्लेषणात्मक अध्ययन प्रस्तुत करता है।",
        keywords: ["राष्ट्रीय शिक्षा नीति 2020", "बहुभाषिकता", "हिन्दी शिक्षण"],
        doi: "10.5281/zenodo.23919548",
        publishedPdfUrl: "/templates/copyright-form.pdf",
        pageRange: "11–19",
        viewCount: 289,
        downloadCount: 94,
        publishedAt: new Date("2026-11-20T08:00:00Z"),
        authors: [
          {
            authorOrder: 1,
            isCorresponding: true,
            fullName: "डॉ. राजेश्वरी शर्मा",
            designation: "प्राध्यापक",
            institution: "काशी हिन्दू विश्वविद्यालय, वाराणसी",
          },
        ],
      },
      {
        issueId: currentIssue.id,
        serialNumber: 3,
        paperId: "JRN-2026-00003",
        registrationId: "RID2026JRN003",
        title:
          "ग्रामीण महाराष्ट्रातील महिला बचत गटांचे आर्थिक सक्षमीकरण आणि डिजिटल साक्षरता: एक चिकित्सक अभ्यास",
        slug: "rural-maharashtra-women-shg-financial-empowerment-marathi",
        abstract:
          "महाराष्ट्राच्या ग्रामीण भागात महिला बचत गटांनी सूक्ष्म अर्थव्यवस्थेला बळकटी दिली आहे. या शोधनिबंधात पुणे आणि सातारा जिल्ह्यातील १८० बचत गटांच्या डिजिटल पेमेंट प्रणालीचा अभ्यास करण्यात आला आहे.",
        keywords: ["महिला बचत गट", "ग्रामीण अर्थव्यवस्था", "डिजिटल साक्षरता"],
        doi: "10.5281/zenodo.23919559",
        publishedPdfUrl: "/templates/copyright-form.pdf",
        pageRange: "20–29",
        viewCount: 256,
        downloadCount: 87,
        publishedAt: new Date("2026-11-22T08:00:00Z"),
        authors: [
          {
            authorOrder: 1,
            isCorresponding: true,
            fullName: "प्रा. सुजाता देशमुख",
            designation: "सहाय्यक प्राध्यापक",
            institution: "सावित्रीबाई फुले पुणे विद्यापीठ, पुणे",
          },
        ],
      },
      {
        issueId: archiveIssue.id,
        serialNumber: 1,
        paperId: "JRN-2025-00041",
        registrationId: "RID2025JRN041",
        title:
          "Blockchain-Backed Academic Credential Verification for State Universities",
        slug: "blockchain-academic-credential-verification",
        abstract:
          "Tamper-evident academic transcripts streamline employer and international university verification aligned with India's Academic Bank of Credits (ABC).",
        keywords: ["Blockchain", "EdTech", "Credential Verification"],
        doi: "10.5281/zenodo.21880102",
        publishedPdfUrl: "/templates/copyright-form.pdf",
        pageRange: "1–9",
        viewCount: 410,
        downloadCount: 155,
        publishedAt: new Date("2025-10-30T10:00:00Z"),
        authors: [
          {
            authorOrder: 1,
            isCorresponding: true,
            fullName: "Prof. Vikramaditya Rao",
            designation: "Professor",
            institution: "IIIT Hyderabad",
          },
        ],
      },
      {
        issueId: specialIssue.id,
        serialNumber: 1,
        paperId: "JRN-2026-00028",
        registrationId: "RID2026JRN028",
        title:
          "Gamified Assessment Frameworks in Undergraduate STEM Classrooms under NEP 2020",
        slug: "gamified-assessment-stem-nep-2020",
        abstract:
          "Continuous formative assessment is central to NEP 2020. This conference special-issue paper analyzes learning outcomes from 420 engineering undergraduates.",
        keywords: ["NEP 2020", "Gamification", "STEM Pedagogy"],
        doi: "10.5281/zenodo.23104411",
        publishedPdfUrl: "/templates/copyright-form.pdf",
        pageRange: "1–11",
        viewCount: 221,
        downloadCount: 79,
        publishedAt: new Date("2026-07-20T10:00:00Z"),
        authors: [
          {
            authorOrder: 1,
            isCorresponding: true,
            fullName: "Dr. Ananya Chatterjee",
            designation: "Associate Professor",
            institution: "Jadavpur University, Kolkata",
          },
        ],
      },
    ];

    for (const art of sampleArticles) {
      await prisma.article.create({
        data: {
          issueId: art.issueId,
          serialNumber: art.serialNumber,
          paperId: art.paperId,
          registrationId: art.registrationId,
          title: art.title,
          slug: art.slug,
          abstract: art.abstract,
          keywords: art.keywords,
          doi: art.doi,
          publishedPdfUrl: art.publishedPdfUrl,
          pageRange: art.pageRange,
          viewCount: art.viewCount,
          downloadCount: art.downloadCount,
          publishedAt: art.publishedAt,
          authors: { create: art.authors },
        },
      });
    }
  }

  await prisma.editorialBoardMember.deleteMany({});
  await prisma.editorialBoardMember.createMany({
    data: [
      {
        fullName: "Dr. Laxman K Gouda",
        boardRole: BoardRole.EDITOR_IN_CHIEF,
        designation: "Editor-in-Chief",
        institution: "Eagle Leap Publication, Pune, Maharashtra, India",
        specialization: "Multidisciplinary Academic Research",
        displayOrder: 1,
      },
      {
        fullName: "Dr. Meenakshi Deshpande",
        boardRole: BoardRole.ASSOCIATE_EDITOR,
        designation: "Professor of Computer Engineering",
        institution: "COEP Technological University, Pune",
        specialization: "Science & Technology, Artificial Intelligence",
        orcidOrScholarUrl: "https://scholar.google.com",
        displayOrder: 1,
      },
      {
        fullName: "Prof. (Dr.) Elena Rostova",
        boardRole: BoardRole.ADVISORY_BOARD,
        designation: "Chair of Environmental Engineering",
        institution: "TU Delft, Netherlands",
        specialization: "Environmental Studies & Sustainability",
        orcidOrScholarUrl: "https://orcid.org/0000-0003-2241-1902",
        displayOrder: 1,
      },
    ],
  });

  await prisma.blogPost.deleteMany({});
  await prisma.blogPost.createMany({
    data: BLOG_POSTS.map((post) => ({
      ...post,
      status: BlogStatus.PUBLISHED,
      isPublished: true,
    })),
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("Seed error:", error);
    await prisma.$disconnect();
    process.exit(1);
  });
