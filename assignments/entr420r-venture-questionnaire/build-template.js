const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, PageBreak,
  Header, PageNumber, Table, TableRow, TableCell, WidthType, ShadingType,
  BorderStyle, LevelFormat, convertInchesToTwip
} = require("docx");
const fs = require("fs");

const FONT = "Times New Roman";
const SZ = 24;          // 12pt
const LINE_15 = 360;    // 1.5 line spacing
const GRAY = "6E6E6E";
const ACCENT = "1F3864";

// ---------- helpers ----------

// Normal body paragraph (1.5 spaced, first-line indent per APA)
const body = (text, opts = {}) => new Paragraph({
  spacing: { line: LINE_15, after: 0 },
  indent: opts.indent === false ? undefined : { firstLine: convertInchesToTwip(0.5) },
  children: [new TextRun({ text, font: FONT, size: SZ })],
});

// Placeholder line where students type their answer
const answerSlot = () => new Paragraph({
  spacing: { line: LINE_15, after: 120 },
  indent: { firstLine: convertInchesToTwip(0.5) },
  children: [new TextRun({
    text: "[Type your answer here. Delete the gray guidance box above once you have written this section.]",
    font: FONT, size: SZ, color: "A6A6A6", italics: true,
  })],
});

// Gray guidance heading inside the hint block
const hintLead = (text) => new Paragraph({
  spacing: { line: 240, before: 60, after: 40 },
  children: [new TextRun({ text, font: FONT, size: 20, italics: true, bold: true, color: GRAY })],
});

// Gray guidance bullet
const hintBullet = (text) => new Paragraph({
  numbering: { reference: "hint-bullets", level: 0 },
  spacing: { line: 240, after: 20 },
  children: [new TextRun({ text, font: FONT, size: 20, italics: true, color: GRAY })],
});

// Word-count target line
const target = (text) => new Paragraph({
  spacing: { line: 240, before: 40, after: 120 },
  border: { top: { style: BorderStyle.SINGLE, size: 4, space: 4, color: "D9D9D9" } },
  children: [new TextRun({ text: "Target length: " + text, font: FONT, size: 20, italics: true, color: GRAY })],
});

// APA Level 1 heading — centered, bold
const h1 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  alignment: AlignmentType.CENTER,
  spacing: { line: LINE_15, before: 240, after: 60 },
  children: [new TextRun({ text, font: FONT, size: SZ, bold: true, color: "000000" })],
});

// APA Level 2 heading — flush left, bold. Holds the full question text.
const h2 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  spacing: { line: LINE_15, before: 200, after: 40 },
  children: [new TextRun({ text, font: FONT, size: SZ, bold: true, color: "000000" })],
});

const blank = (n = 1) => Array.from({ length: n }, () => new Paragraph({
  spacing: { line: LINE_15 }, children: [new TextRun({ text: "", font: FONT, size: SZ })],
}));

// Title-page centered line
const tp = (text, bold = false) => new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { line: LINE_15 },
  children: [new TextRun({ text, font: FONT, size: SZ, bold })],
});

// Builds a complete question block: heading + guidance + target + answer slot
const question = (headingText, lead, bullets, targetText) => [
  h2(headingText),
  hintLead(lead),
  ...bullets.map(hintBullet),
  target(targetText),
  answerSlot(),
];

// ---------- work-split table ----------

const TABLE_W = 9360; // 8.5" page - 2 x 1" margins
const COLS = [3000, 1900, 1600, 2860];

const cell = (text, { bold = false, shade = null, align = AlignmentType.LEFT, w } = {}) =>
  new TableCell({
    width: { size: w, type: WidthType.DXA },
    shading: shade ? { type: ShadingType.CLEAR, fill: shade, color: "auto" } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [new Paragraph({
      alignment: align,
      spacing: { line: 240 },
      children: [new TextRun({ text, font: FONT, size: 20, bold, color: bold ? "FFFFFF" : "000000" })],
    })],
  });

const splitRows = [
  ["Title page + formatting setup", "", "", ""],
  ["Q1-Q3  Company", "", "", ""],
  ["Q4-Q5  Location", "", "", ""],
  ["Q6  Founders (20% of grade)", "", "", ""],
  ["Q7-Q8  Origin + differentiation", "", "", ""],
  ["Q9  Revenue model + math", "", "", ""],
  ["Q10-Q11  Early users + closing pitch", "", "", ""],
  ["References + APA consistency pass", "", "", ""],
  ["Turnitin check, export PDF, submit", "", "", ""],
];

const workTable = new Table({
  columnWidths: COLS,
  width: { size: TABLE_W, type: WidthType.DXA },
  rows: [
    new TableRow({
      tableHeader: true,
      children: [
        cell("Section", { bold: true, shade: ACCENT, w: COLS[0] }),
        cell("Owner", { bold: true, shade: ACCENT, w: COLS[1] }),
        cell("Draft due", { bold: true, shade: ACCENT, w: COLS[2] }),
        cell("Status / notes", { bold: true, shade: ACCENT, w: COLS[3] }),
      ],
    }),
    ...splitRows.map((r, i) => new TableRow({
      children: r.map((t, j) => cell(t, {
        w: COLS[j],
        shade: i % 2 === 1 ? "F2F2F2" : null,
      })),
    })),
  ],
});

// ---------- document ----------

const doc = new Document({
  creator: "ENTR 420R Team",
  title: "Venture Questionnaire",
  description: "ENTR 420R Deliverable 4 - Venture Questionnaire template",
  numbering: {
    config: [{
      reference: "hint-bullets",
      levels: [{
        level: 0,
        format: LevelFormat.BULLET,
        text: "•",
        alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 620, hanging: 260 } } },
      }],
    }],
  },
  styles: {
    default: {
      document: { run: { font: FONT, size: SZ, color: "000000" } },
    },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: SZ, bold: true, color: "000000" } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: SZ, bold: true, color: "000000" } },
    ],
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 }, // US Letter
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
      },
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: SZ })],
        })],
      }),
    },
    children: [

      // ============ TITLE PAGE (APA 7 student) ============
      ...blank(3),
      tp("Venture Questionnaire: [Company Name]", true),
      ...blank(1),
      tp("[Founder Name], [Founder Name], [Founder Name], and [Founder Name]"),
      tp("Eller College of Management, University of Arizona"),
      tp("ENTR 420R: Innovation Principles and Environments"),
      tp("[Instructor Name]"),
      tp("August 16, 2026"),

      new Paragraph({ children: [new PageBreak()] }),

      // ============ HOW TO USE (delete before submitting) ============
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        border: {
          top: { style: BorderStyle.SINGLE, size: 6, space: 6, color: "C00000" },
          bottom: { style: BorderStyle.SINGLE, size: 6, space: 6, color: "C00000" },
        },
        children: [new TextRun({ text: "DELETE THIS ENTIRE PAGE BEFORE SUBMITTING", font: FONT, size: 22, bold: true, color: "C00000" })],
      }),

      h1("How to Use This Template"),
      new Paragraph({ spacing: { line: 240, after: 60 }, children: [new TextRun({
        text: "Each of the 11 questions is already inserted as a heading, exactly as the assignment requires. Under each heading you will find a gray guidance box telling you what the grader is looking for, a suggested word count, and a placeholder line for your answer.",
        font: FONT, size: 22 })] }),

      hintLead("Working through it:"),
      hintBullet("Write your answer in place of the gray placeholder line, then delete the gray guidance box above it. When all the gray text is gone, the document is finished."),
      hintBullet("Do not delete or reword the question headings themselves - the assignment explicitly requires each question, with its number, as a heading."),
      hintBullet("The suggested word counts add up to roughly 1,700 words, which lands around 4.5 pages at 1.5 spacing. The minimum is four pages, so this leaves a small buffer."),
      hintBullet("Formatting is already set: US Letter, 1-inch margins, Times New Roman 12 pt, 1.5 line spacing, page numbers top right. Do not change these."),
      hintBullet("Q6 (Founders) is worth 20% and the four questions under The Idea are worth 50% combined. Spend your time proportionally - Q9 in particular is where the grade is won or lost."),
      hintBullet("Cite any market size, competitor, or industry figure in APA 7 format and add it to the References page. Uncited numbers read as invented."),

      hintLead("Before you submit:"),
      hintBullet("Delete this page and every remaining gray guidance box."),
      hintBullet("Confirm the document is at least four full pages of body text, not counting the title page and References."),
      hintBullet("Run the Turnitin similarity check (studenthelp.intech.arizona.edu/article/85-check-work) and adjust if needed."),
      hintBullet("Save as PDF named Team[N]VentureQuestionnaire.pdf - no spaces, punctuation, or special characters."),
      hintBullet("One team member submits to the Week 6 > Venture Questionnaire drop box by Sunday, August 16 at 11:59 PM AZ time."),

      h1("Team Work Split"),
      new Paragraph({ spacing: { after: 120 }, children: [new TextRun({
        text: "Fill in owners and internal deadlines so nothing is orphaned. Delete this table along with the rest of the page.",
        font: FONT, size: 20, italics: true, color: GRAY })] }),
      workTable,

      new Paragraph({ children: [new PageBreak()] }),

      // ============ BODY ============
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { line: LINE_15, after: 60 },
        children: [new TextRun({ text: "Venture Questionnaire: [Company Name]", font: FONT, size: SZ, bold: true })],
      }),

      h1("Company"),

      ...question(
        "Q1. Company name.",
        "What to include:",
        [
          "The name you are launching under, stated plainly. Add a one-line tagline underneath if it clarifies what you do.",
          "If the name is deliberate (a pun, a founder's name, a word in another language), one sentence on why - it signals intent to the reader.",
          "Worth a quick check that the name is not already taken in your industry and that a reasonable domain exists.",
        ],
        "1-2 sentences (about 25 words)."
      ),

      ...question(
        "Q2. Describe what your idea is in 50 words or less.",
        "What to include:",
        [
          "This is a hard cap - count the words. Going over is an easy, avoidable deduction.",
          "Cover three things: who has the problem, what the problem is, and what you do about it.",
          "Write this one LAST, after Q3 through Q11 are drafted. It is much easier to compress a pitch you already understand than to write it cold.",
          "Avoid buzzwords (revolutionary, disruptive, AI-powered) unless they are literally accurate. A plain sentence reads as more credible.",
        ],
        "50 words maximum - this is a hard limit."
      ),

      ...question(
        "Q3. What is your company going to make? Please describe your product or service and what it does or will do.",
        "What to include:",
        [
          "Describe the actual thing. Is it physical, digital, a service, a marketplace, a subscription? The reader should be able to picture it.",
          "Walk through one concrete user interaction start to finish: the customer opens/receives/buys X, then Y happens, and they end up with Z.",
          "Separate what exists at launch (your MVP) from what comes later. Investors care about scope discipline.",
          "List the three or four core features that make it work. Resist listing twelve.",
        ],
        "About 150 words."
      ),

      h1("Location"),

      ...question(
        "Q4. Where would you launch this idea - city, state, country.",
        "What to include:",
        [
          "Be specific: a named city, state, and country. 'The Southwest' or 'online' is not an answer.",
          "If launch and operations are in different places (headquarters here, manufacturing there), name both now and explain in Q5.",
        ],
        "1-2 sentences (about 25 words)."
      ),

      ...question(
        "Q5. Why are you choosing this location (in Q4) as your launch site? Are you out-sourcing production, manufacturing (if relevant)?",
        "What to include - the rubric rewards how well you ARGUE this, not just that you answer it:",
        [
          "Give at least three distinct reasons. Strong ones: density of your target customer, cost of operating there, access to talent or suppliers, regulatory climate, an existing network or ecosystem you can plug into, proximity to a pilot partner.",
          "Support at least one reason with a cited figure - population, industry concentration, cost comparison, university or incubator presence.",
          "Say why here and not the obvious alternative. Naming a rejected city and explaining the tradeoff is the single easiest way to show real reasoning.",
          "Answer the outsourcing question explicitly, even if the answer is no. If yes: what is outsourced, roughly where, and why that beats doing it in house.",
          "Tie the location back to the founders where it is true - if one of you already lives there or has contacts there, that is a genuine advantage.",
        ],
        "About 150 words."
      ),

      h1("Founders"),

      ...question(
        "Q6. Tell us about you, the company founders - names, areas of expertise, and future roles in the venture. If you need outside expertise (for example, app developers), state this here.",
        "What to include - this section alone is 20% of the grade, so give every founder real substance:",
        [
          "For each founder, cover all three things the question asks: full name, area of expertise, and the specific role they will hold in the venture (title plus what they actually own day to day).",
          "Make expertise concrete. 'Good with numbers' is filler; 'two years in accounts receivable at a logistics firm' is evidence. Coursework, jobs, internships, family businesses, and side projects all count.",
          "Connect each person to a need the venture actually has. The reader should finish this section understanding why THIS group can build THIS venture.",
          "Name your gaps honestly and say how you will fill them - contract developer, agency, part-time CPA, faculty advisor, or a hire funded after first revenue. Naming a gap reads as self-aware; hiding one reads as naive.",
          "One or two sentences on how you will work together (decision-making, equity split, or how you already collaborate) rounds this out.",
          "A short paragraph per founder keeps it readable. Do not let one founder's paragraph be three times another's.",
        ],
        "About 300 words - roughly 60-75 per founder plus the outside-expertise paragraph."
      ),

      h1("The Idea"),

      ...question(
        "Q7. How did you come up with the idea? Do any of you have experience in this area?",
        "What to include:",
        [
          "Tell the actual origin story. A specific frustrating moment, an observation at a job, a problem in a family business, or a gap someone kept running into is far more convincing than 'we brainstormed and identified an opportunity.'",
          "Answer the experience half directly. Any relevant work, coursework, volunteering, or lived experience with the problem belongs here.",
          "If nobody has direct experience, say what you did instead - people you interviewed, places you observed, research you read. Effort substitutes for credentials.",
          "Keep it tight. This question sets up Q8 and Q9; it is not the centerpiece.",
        ],
        "About 150 words."
      ),

      ...question(
        "Q8. What is unique and new about your idea? Who would be your closest competitors (name the companies/organizations) and why/how is your offering superior? What do you get that your competitors do not?",
        "What to include - this is a four-part question, so answer all four parts:",
        [
          "State plainly what is new. If the product is not novel, the novelty may be the market, the price point, the delivery model, or the customer you serve. 'Nobody is doing this' is almost never true and reads as poor research.",
          "Name two to four real competitors by company name, including the indirect one - the spreadsheet, the incumbent habit, or the do-nothing option customers use today.",
          "Compare on specific dimensions (price, speed, coverage, ease, trust), not vague superiority. A short comparison across two or three axes is very effective here.",
          "Answer the last part explicitly: what do YOU have that they cannot easily copy? Proprietary data, an exclusive supplier or campus relationship, a cost structure, domain expertise, a community, switching costs.",
          "Acknowledge one thing a competitor does better than you. It costs nothing and makes the rest of your analysis more believable.",
          "Cite your competitor claims. Pricing and feature assertions should trace to a source in the References page.",
        ],
        "About 250 words."
      ),

      ...question(
        "Q9. How will you make money and how much will you make? A well-argued estimate is fine.",
        "What to include - the rubric names 'the money side' as its criterion, so this is the highest-value question on the assignment. Show your arithmetic:",
        [
          "Name the revenue model: unit sales, subscription, commission or take rate, licensing, advertising, tiered service. If there is more than one stream, list each.",
          "State your price and defend it against what competitors charge or what the customer currently spends on the alternative.",
          "Give the unit economics: revenue per unit or customer, minus the direct cost to deliver it, equals contribution per unit. Even rough numbers beat none.",
          "Size the market with a cited figure, then narrow it to a realistic slice. 'The US market is $X billion' is meaningless alone; 'roughly N customers in our launch city, and we project capturing M% in year one' is an argument.",
          "Build a simple three-year projection and SHOW THE CHAIN: customers x price x purchase frequency = revenue. A grader can follow multiplication; they cannot follow an unexplained number.",
          "State your assumptions out loud and flag the one that would hurt most if wrong. 'A well-argued estimate is fine' means the reasoning is graded, not the accuracy.",
          "Note startup costs and roughly when you expect to break even, even approximately.",
        ],
        "About 300 words - the longest answer in the document."
      ),

      ...question(
        "Q10. How will you attract users in the early stages?",
        "What to include:",
        [
          "Be specific about the first 100 customers, not the eventual millions. Name actual channels: specific campus organizations, named local businesses, a subreddit or Facebook group, a trade association, farmers markets, a partner's existing customer list.",
          "Explain why each channel reaches YOUR customer specifically. 'Social media marketing' is not a plan; 'the three Tucson running clubs that already meet weekly' is.",
          "Give a rough cost per acquisition or a budget for early marketing, and connect it back to the unit economics in Q9.",
          "Include at least one low-cost or zero-cost tactic - a pilot, a referral incentive, a partnership, founder-led direct outreach. It shows capital efficiency.",
          "If there is a chicken-and-egg problem (a marketplace needing both sides), say which side you seed first and how.",
        ],
        "About 200 words."
      ),

      ...question(
        "Q11. Tell us something that will convince us your group and idea have what it takes to be the next big thing.",
        "What to include - this is your closing argument, so end strong:",
        [
          "Lead with evidence, not enthusiasm. Anything real you have already done counts: customer interviews conducted, a survey run, a prototype built, a letter of interest, a waitlist, a conversation with a potential supplier.",
          "Make a 'why now' argument - a shift in cost, regulation, technology, or behavior that makes this possible today when it was not five years ago.",
          "Connect the team back to the opportunity one final time: this specific group is unusually well suited to this specific problem because of X.",
          "Name the biggest risk and your plan for it. Confidence that acknowledges risk is more persuasive than confidence that ignores it.",
          "Close on one memorable, concrete sentence. Do not end on a cliche about passion and hard work.",
        ],
        "About 150 words."
      ),

      new Paragraph({ children: [new PageBreak()] }),

      // ============ REFERENCES ============
      h1("References"),
      hintLead("APA 7 reference list - formatting is 10% of the grade:"),
      hintBullet("Alphabetize by author surname. Every entry uses a hanging indent (already applied to the placeholder entries below)."),
      hintBullet("Every source listed here must have a matching in-text citation in the body, and every in-text citation must appear here."),
      hintBullet("Most of your citations will come from Q5 (location data), Q8 (competitors), and Q9 (market size and pricing)."),
      hintBullet("If you genuinely cite no outside sources, delete this entire page - an empty References page is worse than none. But a venture questionnaire with zero sources is a weak argument."),
      hintBullet("Replace both placeholder entries below with your real sources."),

      new Paragraph({
        spacing: { line: LINE_15, before: 120 },
        indent: { left: convertInchesToTwip(0.5), hanging: convertInchesToTwip(0.5) },
        children: [new TextRun({
          text: "[Author, A. A.] ([Year]). [Title of the report in sentence case]. [Publisher or Site Name]. [URL]",
          font: FONT, size: SZ, color: "A6A6A6", italics: true })],
      }),
      new Paragraph({
        spacing: { line: LINE_15 },
        indent: { left: convertInchesToTwip(0.5), hanging: convertInchesToTwip(0.5) },
        children: [new TextRun({
          text: "[Organization Name]. ([Year]). [Title of the web page in sentence case]. [URL]",
          font: FONT, size: SZ, color: "A6A6A6", italics: true })],
      }),
    ],
  }],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(process.argv[2] || "VentureQuestionnaire_Template.docx", buf);
  console.log("written");
});
