const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, PageBreak,
  Header, PageNumber, Table, TableRow, TableCell, WidthType, ShadingType,
  BorderStyle, LevelFormat, convertInchesToTwip
} = require("docx");
const fs = require("fs");

const FONT = "Times New Roman";
const SZ = 24;
const LINE_15 = 360;
const GRAY = "6E6E6E";
const NAVY = "1F3864";
const RED = "C00000";

const answerSlot = () => new Paragraph({
  spacing: { line: LINE_15, after: 120 },
  indent: { firstLine: convertInchesToTwip(0.5) },
  children: [new TextRun({
    text: "[Type your answer here. Delete the guidance above once this section is written.]",
    font: FONT, size: SZ, color: "A6A6A6", italics: true,
  })],
});

const hintLead = (text, color = GRAY) => new Paragraph({
  spacing: { line: 240, before: 60, after: 40 },
  children: [new TextRun({ text, font: FONT, size: 20, italics: true, bold: true, color })],
});

const hintBullet = (text) => new Paragraph({
  numbering: { reference: "hint-bullets", level: 0 },
  spacing: { line: 240, after: 20 },
  children: [new TextRun({ text, font: FONT, size: 20, italics: true, color: GRAY })],
});

// Carried-over fact from Deliverable 3 - navy so it is visually distinct
const d3Bullet = (text) => new Paragraph({
  numbering: { reference: "hint-bullets", level: 0 },
  spacing: { line: 240, after: 20 },
  children: [new TextRun({ text, font: FONT, size: 20, italics: true, color: NAVY })],
});

const flag = (text) => new Paragraph({
  spacing: { line: 240, before: 60, after: 60 },
  indent: { left: 260 },
  border: { left: { style: BorderStyle.SINGLE, size: 12, space: 8, color: RED } },
  children: [
    new TextRun({ text: "Watch out: ", font: FONT, size: 20, bold: true, italics: true, color: RED }),
    new TextRun({ text, font: FONT, size: 20, italics: true, color: RED }),
  ],
});

const target = (text) => new Paragraph({
  spacing: { line: 240, before: 40, after: 120 },
  border: { top: { style: BorderStyle.SINGLE, size: 4, space: 4, color: "D9D9D9" } },
  children: [new TextRun({ text: "Target length: " + text, font: FONT, size: 20, italics: true, color: GRAY })],
});

const h1 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_1, alignment: AlignmentType.CENTER,
  spacing: { line: LINE_15, before: 240, after: 60 },
  children: [new TextRun({ text, font: FONT, size: SZ, bold: true, color: "000000" })],
});

const h2 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  spacing: { line: LINE_15, before: 200, after: 40 },
  children: [new TextRun({ text, font: FONT, size: SZ, bold: true, color: "000000" })],
});

const blank = (n = 1) => Array.from({ length: n }, () => new Paragraph({
  spacing: { line: LINE_15 }, children: [new TextRun({ text: "", font: FONT, size: SZ })],
}));

const tp = (text, bold = false) => new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { line: LINE_15 },
  children: [new TextRun({ text, font: FONT, size: SZ, bold })],
});

// blocks: array of paragraph objects between target and answer slot
const question = (headingText, blocks, targetText) => [
  h2(headingText), ...blocks, target(targetText), answerSlot(),
];

// ---------- work-split table ----------
const TABLE_W = 9360;
const COLS = [3000, 1900, 1600, 2860];

const cell = (text, { bold = false, shade = null, w } = {}) =>
  new TableCell({
    width: { size: w, type: WidthType.DXA },
    shading: shade ? { type: ShadingType.CLEAR, fill: shade, color: "auto" } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [new Paragraph({
      spacing: { line: 240 },
      children: [new TextRun({ text, font: FONT, size: 20, bold, color: bold ? "FFFFFF" : "000000" })],
    })],
  });

const splitRows = [
  ["Title page + formatting", "", "", "Names, instructor, team number"],
  ["Q1-Q3  Company", "", "", "Compress from D3 concept section"],
  ["Q4-Q5  Location", "", "", "Tucson / U of A argument + cite"],
  ["Q6  Founders (20%)", "", "", "Everyone writes their own paragraph"],
  ["Q7-Q8  Origin + competitors", "", "", "Q8 needs NEW competitor research"],
  ["Q9  Money (highest value)", "", "", "Lift from D3 pro forma - keep consistent"],
  ["Q10-Q11  Users + closing", "", "", "Campus-seeding plan"],
  ["References + APA pass", "", "", "Reuse D3 refs + new competitor refs"],
  ["Turnitin, export PDF, submit", "", "", "Team5VentureQuestionnaire.pdf"],
];

const workTable = new Table({
  columnWidths: COLS,
  width: { size: TABLE_W, type: WidthType.DXA },
  rows: [
    new TableRow({
      tableHeader: true,
      children: ["Section", "Owner", "Draft due", "Notes"].map((t, j) =>
        cell(t, { bold: true, shade: NAVY, w: COLS[j] })),
    }),
    ...splitRows.map((r, i) => new TableRow({
      children: r.map((t, j) => cell(t, { w: COLS[j], shade: i % 2 === 1 ? "F2F2F2" : null })),
    })),
  ],
});

const doc = new Document({
  creator: "Team 5 - ENTR 420R",
  title: "Venture Questionnaire - Gym Buddy Match",
  description: "ENTR 420R Deliverable 4 - Venture Questionnaire template for Gym Buddy Match",
  numbering: {
    config: [{
      reference: "hint-bullets",
      levels: [{
        level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 620, hanging: 260 } } },
      }],
    }],
  },
  styles: {
    default: { document: { run: { font: FONT, size: SZ, color: "000000" } } },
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
        size: { width: 12240, height: 15840 },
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

      // ================= TITLE PAGE =================
      ...blank(3),
      tp("Venture Questionnaire: Gym Buddy Match", true),
      ...blank(1),
      tp("[Founder Name], [Founder Name], [Founder Name], and [Founder Name]"),
      tp("Team 5"),
      tp("Eller College of Management, University of Arizona"),
      tp("ENTR 420R: Innovation Principles and Environments"),
      tp("[Instructor Name]"),
      tp("August 16, 2026"),

      new Paragraph({ children: [new PageBreak()] }),

      // ================= GUIDANCE PAGE =================
      new Paragraph({
        alignment: AlignmentType.CENTER, spacing: { after: 120 },
        border: {
          top: { style: BorderStyle.SINGLE, size: 6, space: 6, color: RED },
          bottom: { style: BorderStyle.SINGLE, size: 6, space: 6, color: RED },
        },
        children: [new TextRun({ text: "DELETE THIS ENTIRE PAGE BEFORE SUBMITTING", font: FONT, size: 22, bold: true, color: RED })],
      }),

      h1("How to Use This Template"),
      new Paragraph({ spacing: { line: 240, after: 60 }, children: [new TextRun({
        text: "All 11 questions are already inserted as headings, worded exactly as the assignment states. Under each one is guidance, a word target, and a placeholder for your answer. Replace the placeholder, delete the guidance. When no colored text remains, the document is done.",
        font: FONT, size: 22 })] }),

      hintLead("The color coding:"),
      hintBullet("Gray = advice on what the grader is looking for."),
      d3Bullet("Navy = a fact, figure, or sentence carried over from your Deliverable 3 pro-forma. Reuse these so the two submissions agree with each other."),
      new Paragraph({
        numbering: { reference: "hint-bullets", level: 0 },
        spacing: { line: 240, after: 20 },
        children: [new TextRun({ text: "Red = a specific weak point a grader is likely to probe. Address it in your answer.", font: FONT, size: 20, italics: true, color: RED })],
      }),
      hintBullet("All three colors get deleted before you submit."),

      hintLead("Priorities:"),
      hintBullet("Q6 (Founders) is 20% of the grade and The Idea questions are 50% combined. Q9 carries the most weight of any single question - the rubric criterion for that 50% is literally 'the money side.'"),
      d3Bullet("Q9 is largely already done. Your Deliverable 3 pro-forma is internally consistent (rows sum, commission ties to subscription revenue, and the $(3,988) reconciles), so lift those figures directly rather than recalculating."),
      hintBullet("Q8 is the one question Deliverable 3 does not help with. You never named a competitor there, and Q8 explicitly requires naming companies. Budget real research time for it."),
      hintBullet("Formatting is preset: US Letter, 1-inch margins, Times New Roman 12 pt, 1.5 spacing, page numbers top right. Do not change these."),

      hintLead("Before submitting:"),
      hintBullet("Delete this page and all remaining gray, navy, and red text."),
      hintBullet("Confirm at least four full pages of body text, excluding title page and References."),
      hintBullet("Run the Turnitin check (studenthelp.intech.arizona.edu/article/85-check-work). Note that reusing sentences from your own Deliverable 3 may flag as self-similarity - paraphrase rather than paste."),
      hintBullet("Save as PDF named Team5VentureQuestionnaire.pdf - no spaces or special characters."),
      hintBullet("One member submits to Week 6 > Venture Questionnaire by Sunday, August 16, 11:59 PM AZ."),

      h1("Team Work Split"),
      workTable,

      new Paragraph({ children: [new PageBreak()] }),

      // ================= BODY =================
      new Paragraph({
        alignment: AlignmentType.CENTER, spacing: { line: LINE_15, after: 60 },
        children: [new TextRun({ text: "Venture Questionnaire: Gym Buddy Match", font: FONT, size: SZ, bold: true })],
      }),

      h1("Company"),

      ...question("Q1. Company name.", [
        hintLead("What to include:"),
        d3Bullet("Gym Buddy Match, per Deliverable 3. Keep the name identical across both deliverables."),
        hintBullet("Add a one-line tagline that signals fitness, not dating - the distinction matters for this venture and you can reinforce it here in four words."),
        hintBullet("One sentence on the name being deliberately literal is worth including: it tells users what the app does before they open it."),
      ], "1-2 sentences (about 25 words)."),

      ...question("Q2. Describe what your idea is in 50 words or less.", [
        hintLead("What to include:"),
        hintBullet("Hard cap at 50 words. Count them. Going over is a free deduction."),
        hintBullet("Fit in four things: who (college students and 18-34 year olds), the problem (nobody expects them to show up), the solution (matching on schedule overlap first), and the accountability hook (reliability score)."),
        d3Bullet("Raw material is in your D3 concept paragraph, but compress rather than paste - Turnitin will see the overlap."),
        hintBullet("Write this LAST, after Q3 through Q11 exist. Compressing a pitch you have already articulated is far easier than writing one cold."),
      ], "50 words maximum - hard limit."),

      ...question("Q3. What is your company going to make? Please describe your product or service and what it does or will do.", [
        hintLead("What to include:"),
        d3Bullet("From D3: a mobile app matching users on availability, gym location, fitness interest, experience level, and workout style, for US college students and 18-34 year olds."),
        d3Bullet("Feature set already defined: profile creation, schedule-overlap matching, private chat, workout booking with commitments and reminders, profile verification, gender-preference filtering, report/block, and a reliability score based on punctuality and attendance."),
        hintBullet("Walk through one concrete flow: a student sets availability and home gym, gets matched, books a Tuesday 7 a.m. session, both get reminders, and both reliability scores update afterward. A grader who can picture one session understands the product."),
        hintBullet("State explicitly that schedule overlap is weighted first in the algorithm. That single design decision is the most defensible thing in your product description - a perfect match who never overlaps is worthless."),
        hintBullet("Say plainly that it markets itself as a fitness service, not a dating app. Name the safety features that enforce it."),
        hintBullet("Separate MVP from later features. D3 funds an MVP with profiles, matching, messaging, and reminders at $6,000."),
      ], "About 150 words."),

      h1("Location"),

      ...question("Q4. Where would you launch this idea - city, state, country.", [
        hintLead("What to include:"),
        hintBullet("Name a single specific campus and city, not 'college campuses.' Tucson, Arizona, United States - launching at the University of Arizona - is the answer your own strategy implies."),
        d3Bullet("D3 commits to launching one campus at a time because a viable match pool only exists at campus density. Q4 should name that first campus."),
      ], "1-2 sentences (about 25 words)."),

      ...question("Q5. Why are you choosing this location (in Q4) as your launch site? Are you out-sourcing production, manufacturing (if relevant)?", [
        hintLead("The rubric grades how well you ARGUE this, so give at least three reasons and cite one:"),
        hintBullet("Density is your strongest argument and it is structural, not incidental: a matching product fails below a critical mass of users, and a large single campus concentrates tens of thousands of your exact demographic within walking distance of a handful of gyms. Cite U of A enrollment."),
        hintBullet("The campus rec center concentrates supply too - a small number of gym locations means matches actually overlap in physical space, which a dispersed city launch would not deliver."),
        hintBullet("Founder proximity: you are on this campus, so user interviews, pilot recruiting, and gym partnership meetings cost you nothing but time."),
        hintBullet("Population turnover is a feature here - new students arrive every August with no gym network, which is your ideal user and a recurring acquisition window."),
        hintBullet("Name the alternative you rejected and why. A dense metro like Phoenix has more people but spreads them across hundreds of gyms, so match density per gym collapses. Showing that tradeoff is the cheapest way to demonstrate real reasoning."),
        hintLead("The outsourcing half - do not skip it:"),
        d3Bullet("Answer it directly with D3 figures: development is outsourced to freelance mobile developers at $18-$39/hour (Upwork) rather than hired in-house, built on Bubble to limit custom coding, with $250-$500/month for contract technical support. There is no physical manufacturing."),
        hintBullet("Justify outsourcing in one sentence: it converts a fixed salary into a variable cost the venture can afford pre-revenue."),
      ], "About 150 words."),

      h1("Founders"),

      ...question("Q6. Tell us about you, the company founders - names, areas of expertise, and future roles in the venture. If you need outside expertise (for example, app developers), state this here.", [
        hintLead("20% of the grade rides on this one question - give every founder real substance:"),
        hintBullet("Each founder needs all three things the question asks: full name, area of expertise, and the specific role they will hold (a title AND what they actually own week to week)."),
        hintBullet("Make expertise concrete and evidenced. 'Business major' is filler; 'ran social media for a 400-member campus club' or 'two summers at a gym front desk' is evidence. Jobs, internships, coursework, athletics, family businesses, and side projects all count."),
        hintBullet("Tie each person to a real need of THIS venture: someone owns growth and campus partnerships, someone owns the product spec and developer management, someone owns finance and the pro-forma, someone owns community, safety policy, and support."),
        hintBullet("Anyone with gym, coaching, athletics, or personal-training experience should say so - it is direct domain credibility for a fitness product and it also feeds Q7."),
        hintLead("The outside-expertise half is mandatory here, and you have a clean answer:"),
        d3Bullet("State plainly that no founder is building the app. D3 already budgets freelance mobile development at $6,000 for the MVP, $1,500 for branding, $2,000 for the website, and $250-$500/month for ongoing contract technical support - all outsourced."),
        d3Bullet("Also state that founders take no salary in Year 1 and personally handle marketing and administration. That is a real capital-efficiency point and it is already baked into your operating costs."),
        hintBullet("Naming the gap reads as self-aware. Add one sentence on how you manage a freelance developer without technical founders - written specs, milestone-based payments, a no-code platform you can maintain yourselves."),
        hintBullet("One or two sentences on decision-making or equity split closes the section well, and it connects to the 83.3% founder ownership in your D3 valuation."),
        flag("Keep the paragraphs even. One founder with a rich paragraph and three with a single line reads as an unequal team and costs you on a criterion worth a fifth of the grade."),
      ], "About 300 words - roughly 60-75 per founder plus the outsourcing paragraph."),

      h1("The Idea"),

      ...question("Q7. How did you come up with the idea? Do any of you have experience in this area?", [
        hintLead("What to include:"),
        d3Bullet("Your strongest material is the five user interviews from D3. Quote them: one subject said nobody cared whether he went, so he skipped. Another said she would be significantly less disciplined without a partner because the gym intimidates her and she would not know how to approach fitness there."),
        hintBullet("Lead with the insight those interviews produced - the problem is not motivation or information, it is that nobody expects you to show up. That reframing is the origin of the product and it is genuinely good."),
        hintBullet("Say who did the interviewing and how the idea surfaced. 'We brainstormed and identified an opportunity' is the weakest possible version; a specific conversation is the strongest."),
        hintBullet("Answer the experience half directly: gym membership, athletics, coaching, intramurals, or being the intimidated beginner yourselves all qualify. Lived experience of the problem is legitimate experience here - say so."),
        hintBullet("Keep it tight. This question sets up Q8 and Q9 rather than carrying weight itself."),
      ], "About 150 words."),

      ...question("Q8. What is unique and new about your idea? Who would be your closest competitors (name the companies/organizations) and why/how is your offering superior? What do you get that your competitors do not?", [
        flag("This is the only question Deliverable 3 gives you nothing for - you never named a competitor. It is a four-part question, and 'nobody else does this' is not survivable. Do the research."),
        hintLead("Competitors to investigate and name - verify each is still operating before citing it:"),
        hintBullet("Direct workout-partner apps: Gymder, Spotter, and similar gym-partner matching apps on the App Store. Check what they charge and what they actually match on."),
        hintBullet("Adjacent social-fitness platforms: Strava (community and challenges), Meetup (group fitness events), and Bumble BFF (platonic matching, non-fitness)."),
        hintBullet("The incumbent institution: the campus rec center's own partner-finder boards, group fitness classes, intramurals, and club sports - free, already trusted, and your most realistic competition."),
        hintBullet("Paid accountability: personal trainers and class-based gyms like Orangetheory or F45, which solve the same show-up problem at 10-20x your price. That price gap is an argument in your favor - make it."),
        hintBullet("The real default: doing nothing, or texting a friend. Name it. Most of your users are not choosing between apps."),
        hintLead("Your differentiation - state these as your answer to 'what do you get that they do not':"),
        d3Bullet("Schedule overlap weighted first in matching, not as a filter afterward. Most competitors match on interest or location and leave timing to the users."),
        d3Bullet("The reliability score based on punctuality and attendance. This is your best answer to the last part of the question - it directly attacks the number-one objection your interviews surfaced, that a paper match is worthless if the person never shows."),
        d3Bullet("The explicit fitness-not-dating positioning, enforced by verification, gender-preference filtering, and report/block. Dating-adjacent ambiguity is the failure mode of every app in this space; you designed against it."),
        d3Bullet("Campus-by-campus density strategy, which produces liquidity in one market rather than a thin national user base."),
        hintBullet("Compare on two or three explicit dimensions - price, whether timing is matched, and whether accountability is enforced - rather than claiming general superiority."),
        hintBullet("Concede one thing a competitor does better. Strava's network and Orangetheory's real coaching are honest concessions that make everything else you claim more credible."),
        hintBullet("Cite every competitor pricing or feature claim and add the source to References."),
      ], "About 250 words."),

      ...question("Q9. How will you make money and how much will you make? A well-argued estimate is fine.", [
        hintLead("Highest-value question on the assignment. Your D3 pro-forma already answers most of it - show the chain, do not just assert totals:"),
        d3Bullet("Three revenue streams: freemium premium subscriptions at $4.99/month, gym partnerships at $100/month per gym, and featured trainer listings at $20/month."),
        d3Bullet("Free tier gets a profile, limited matches, and booking. Premium gets unlimited matches, verified status, recurring bookings, and reminders - the accountability features are what you charge for, which is the right thing to put behind the paywall."),
        d3Bullet("Year 1 (2027): total revenue $29,951, operating expenses $21,264, one-time start-up costs $12,675, net $(3,988)."),
        d3Bullet("Start-up costs break down as $6,000 app development, $2,000 website, $1,500 branding, $1,300 launch marketing and testing, $875 registration/legal/app-store, $1,000 contingency."),
        d3Bullet("Growth path: subscribers rise from 30 in February to 1,200 in December; gym partners from 1 in April to 5; trainer listings from 5 in May to 35. December revenue is $7,188/month."),
        d3Bullet("Apple and Google take 15% under their small-business programs, which is why commission scales from $22 in February to $898 in December."),
        d3Bullet("The funding ask is already worked out in D3: $20,000 raised against a $100,000 pre-money valuation, giving a $120,000 post-money and roughly 16.7% to the investor with founders retaining 83.3%. The assignment's stated learning objective is convincing an investor, so name the ask and what it buys - launch plus absorbing the Year-1 loss."),
        hintLead("Figures derived from your own pro-forma that are not stated in D3 - these make the answer much stronger:"),
        d3Bullet("Monthly operating break-even lands in July 2027; June is within $30 of flat. Cumulative operating cash turns positive in October 2027."),
        d3Bullet("December exit run-rate: $86,256/year revenue against $33,072/year operating costs, roughly $53,000/year of operating profit - which is how you answer 'how much will you make' without ending on a loss."),
        d3Bullet("The Year-1 loss is entirely a start-up-cost artifact: operations generate +$8,687 cumulative by December, against $12,675 of one-time spend, so the venture repays its start-up cost around month 13."),
        d3Bullet("Unit economics: $4.99 less the 15% store fee is $4.24/month net per subscriber. Year-1 marketing of $9,000 against 1,200 December subscribers is about $7.50 acquired cost, paying back in under two months."),
        flag("The assumption a grader will push on: 1,200 paying subscribers by month 12 on a single campus. At a typical 3-5% freemium conversion that implies 24,000-40,000 registered users, which exceeds one campus. Fix it by either stating a higher conversion rate and defending it, or by saying you expand to campuses 2-4 mid-year. Name this as your key assumption before the grader names it for you."),
        hintBullet("Show at least one calculation as an explicit chain - subscribers x $4.99 x 12 - so the reader can follow the arithmetic instead of trusting a total."),
        hintBullet("Close by naming your riskiest assumption. 'A well-argued estimate is fine' means reasoning is graded, not accuracy."),
      ], "About 300 words - the longest answer in the document."),

      ...question("Q10. How will you attract users in the early stages?", [
        hintLead("Be concrete about the first hundred users on one campus, not the eventual millions:"),
        d3Bullet("D3 budgets $500/month rising to $1,000 for social ads, promotions, referrals, and outreach to gyms and trainers, plus $1,300 of launch marketing and user testing. Tie your tactics to those numbers."),
        hintBullet("Solve the cold-start problem explicitly. A matching app with 20 users is useless, so say how you seed density: recruit a launch cohort before opening, target one gym at one time of day, or run a sign-up drive during Week of Welcome when new students have no gym network."),
        hintBullet("Name actual channels: campus rec center partnerships, intramural and club sports rosters, Greek life, residence-hall floor programming, campus subreddits and class group chats, and student-org fairs."),
        hintBullet("Your gym partnerships are an acquisition channel, not just revenue - a partner gym promoting the app to its own members lowers CAC and seeds density at a single location. Say so; it makes the $100/month look cheap for both sides."),
        hintBullet("Referral mechanics fit this product unusually well, since a user who invites a friend brings their own match. Mention it."),
        hintBullet("Include at least one zero-cost tactic: founder-led tabling at the rec center, free premium for the first cohort, or a partnership with a fitness student org."),
        hintBullet("Connect back to Q9 with the $7.50 acquired cost against $4.24/month net revenue - it shows the marketing budget is defensible, not arbitrary."),
      ], "About 200 words."),

      ...question("Q11. Tell us something that will convince us your group and idea have what it takes to be the next big thing.", [
        hintLead("Closing argument - lead with evidence, not enthusiasm:"),
        d3Bullet("You have primary research: five user interviews that produced a specific, non-obvious insight - the barrier is not motivation or information, it is that nobody expects you to show up. Most student ventures assert a problem; you validated one."),
        d3Bullet("You have a costed, internally consistent financial model showing operating break-even in month seven and a roughly $53,000/year profit run-rate exiting Year 1 on $20,000 of capital."),
        hintBullet("Make a 'why now' argument: no-code platforms like Bubble put a functioning MVP within a $6,000 budget that would have cost multiples of that a few years ago, so the venture is buildable by a non-technical student team today."),
        hintBullet("Connect team to opportunity one last time - you are the target user, on the target campus, with direct access to the first thousand customers."),
        hintBullet("Name the biggest risk and your answer to it. The honest one is liquidity: the app is worthless until enough users exist on one campus, which is exactly why you launch campus by campus rather than nationally. Turning your biggest risk into the reason for your strategy is the strongest move available in this answer."),
        hintBullet("End on one concrete sentence, not a cliche about passion. Something like the gym problem being solved not with better information but with someone waiting at 7 a.m."),
      ], "About 150 words."),

      new Paragraph({ children: [new PageBreak()] }),

      // ================= REFERENCES =================
      h1("References"),
      hintLead("APA 7 - formatting is 10% of the grade:"),
      hintBullet("Alphabetize by author surname, hanging indent on every entry (already applied below)."),
      hintBullet("Every entry needs a matching in-text citation, and vice versa."),
      d3Bullet("The entries below are carried over from your Deliverable 3 reference list and are the ones likely to be cited again in Q5, Q6, and Q9. Delete any you do not actually cite in THIS document - an uncited reference is an APA error."),
      hintBullet("You still need to add: a University of Arizona enrollment source for Q5, and a source for every competitor pricing or feature claim in Q8."),

      ...[
        "Apple. (n.d.). App Store Small Business Program. Retrieved August 5, 2026, from https://developer.apple.com/app-store/small-business-program/",
        "Apple. (n.d.). Membership details: Apple Developer Program. Retrieved August 5, 2026, from https://developer.apple.com/programs/whats-included/",
        "Bubble. (2026, May 18). How much does it cost to create an app in 2026? https://bubble.io/blog/how-much-does-it-cost-to-create-an-app/",
        "GoDaddy. (2026, February 27). How much does a website cost in 2026? https://www.godaddy.com/resources/skills/how-much-does-a-website-cost",
        "Google Play. (n.d.). Service fees. Retrieved August 5, 2026, from https://support.google.com/googleplay/android-developer/answer/112622",
        "Google Workspace. (n.d.). Compare flexible pricing plan options. Retrieved August 5, 2026, from https://workspace.google.com/pricing",
        "Metz, J. (2025, July 23). How much does small business insurance cost? Forbes Advisor. https://www.forbes.com/advisor/business-insurance/small-business-insurance-cost/",
        "Upwork. (n.d.). Graphic designer hourly rates: Cost to hire a graphic designer. Retrieved August 5, 2026, from https://www.upwork.com/hire/graphic-designers/cost/",
        "Upwork. (n.d.). Mobile app developer hourly rates: Cost to hire a mobile app developer. Retrieved August 5, 2026, from https://www.upwork.com/hire/mobile-app-developers/cost/",
        "Upwork. (n.d.). Web designer hourly rates: Cost to hire a web designer. Retrieved August 5, 2026, from https://www.upwork.com/hire/web-designers/cost/",
      ].map((t) => new Paragraph({
        spacing: { line: LINE_15 },
        indent: { left: convertInchesToTwip(0.5), hanging: convertInchesToTwip(0.5) },
        children: [new TextRun({ text: t, font: FONT, size: SZ })],
      })),

      new Paragraph({
        spacing: { line: LINE_15 },
        indent: { left: convertInchesToTwip(0.5), hanging: convertInchesToTwip(0.5) },
        children: [new TextRun({
          text: "[Add: University of Arizona enrollment source for Q5, and one source per competitor claim in Q8.]",
          font: FONT, size: SZ, color: "A6A6A6", italics: true })],
      }),
    ],
  }],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(process.argv[2] || "Team5VentureQuestionnaire_Template.docx", buf);
  console.log("written");
});
