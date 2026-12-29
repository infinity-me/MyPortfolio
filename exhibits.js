import { projects } from "./projects";
export const realms = [
  "Cadet campus",
  "The shared flat",
  "Expedition ridge",
  "Market square",
  "Memory garden",
  "Tournament bowl",
  "Interview lab",
];
export const exhibits = [
  [
    [
      "Admissions",
      "A student record connects admissions, cadet IDs, transport and inventory. The school moved its legacy VIDYAOne records into the new system.",
      "Choose a role to preview its workspace.",
      ["Student", "Staff", "Admin"],
      [
        "Your results, attendance and certificates.",
        "Class registers and exam results.",
        "Admissions, fee collection and staff access.",
      ],
    ],
    [
      "Fee office",
      "Payments can generate a browser-printable fee receipt. Staff can also issue certificates without switching tools.",
      "Try a sample term fee of ₹4,500.",
      ["Pay ₹2,000", "Pay in full"],
      [
        "Receipt issued for ₹2,000. ₹2,500 remains.",
        "Receipt issued for ₹4,500. Balance cleared.",
      ],
    ],
    [
      "Helpdesk",
      "A Gemini assistant helps visitors navigate the school website. The ERP uses Google sign-in and role permissions across more than 60 REST endpoints.",
      "Find a school service.",
      ["Exam marks", "Bus allocation"],
      ["Student dashboard → Results", "Admin dashboard → Transport"],
    ],
  ],
  [
    [
      "Shared bills",
      "Dera supports six ways to split a flat expense and suggests settlements between flatmates.",
      "Split a sample ₹1,800 electricity bill.",
      ["2 people", "3 people", "4 people"],
      ["₹900 each.", "₹600 each.", "₹450 each."],
    ],
    [
      "Cash planner",
      "Personal cashflow and the Udhaar ledger keep household expenses separate from money lent or borrowed.",
      "Start with ₹3,200 and log a transaction.",
      ["Buy food · ₹240", "Receive ₹500"],
      ["Available balance ₹2,960.", "Available balance ₹3,700."],
    ],
    [
      "Private notes",
      "Encrypted notes use AndroidKeyStore and AES-256-GCM. Room stores local records across 36 entities. Four Glance widgets put shortcuts on the home screen.",
      "Try saving away from Wi-Fi.",
      ["Save offline", "Reconnect"],
      [
        "Saved on this device. Sync is pending.",
        "Pending updates can sync through Supabase RPCs.",
      ],
    ],
  ],
  [
    [
      "Trail planner",
      "Travelers can read itineraries, browse galleries, compare reviews and plan a group expedition.",
      "Pick a sample trail.",
      ["Lake trek", "Summit trek"],
      [
        "Day 1 · Base camp → Day 2 · Alpine lake → Day 3 · Return",
        "Day 1 · Ridge → Day 2 · High camp → Day 3 · Summit → Day 4 · Return",
      ],
    ],
    [
      "Base camp",
      "A database links trip dates, registration and available slots.",
      "There are three sample places left.",
      ["Reserve 2", "Reserve 4"],
      [
        "Two places reserved. One remains.",
        "Only three places available. Try a smaller group.",
      ],
    ],
    [
      "Guide station",
      "A companion Android app lets organizers manage trips, registrations and users from a phone. Expo supports over-the-air updates.",
      "Open a guide workflow.",
      ["Check in", "Update trip"],
      [
        "Registrations → Select trip → Review travelers",
        "Trips → Select itinerary → Edit details",
      ],
    ],
  ],
  [
    [
      "Checkout",
      "The POS can hold carts and create GST invoices. The desktop app uses local SQLite for fast barcode scans.",
      "Try a sample ₹1,000 cart with 18% GST.",
      ["80 mm receipt", "A4 invoice"],
      [
        "Thermal receipt · Total ₹1,180",
        "Invoice · Subtotal ₹1,000 · GST ₹180 · Total ₹1,180",
      ],
    ],
    [
      "Stockroom",
      "Inventory includes expiry tracking and multi-store reporting. Customer khata records credit and repayments.",
      "There are 12 sample units on the shelf.",
      ["Sell 3", "Receive 7"],
      ["9 units remaining.", "19 units in stock."],
    ],
    [
      "Sync desk",
      "Local transactions sync to PostgreSQL. Encrypted Drive backups protect records, and Groq and Gemini support the business advisor.",
      "Choose the store connection.",
      ["Offline", "Online"],
      [
        "Keep billing on the desktop. Queue changes locally.",
        "Reconcile local and cloud changes in both directions.",
      ],
    ],
  ],
  [
    [
      "Journal",
      "Memories support multiple chapters and eight themes. Recurring birthdays and eight native widgets help surface saved moments.",
      "Try a journal theme.",
      ["Dusk", "Mint", "Honey"],
      [
        "A violet evening journal.",
        "A cool green reading room.",
        "Warm amber pages.",
      ],
    ],
    [
      "Search archive",
      "SQLite FTS5 indexes notes locally. WAL mode lets the app read while a write is in progress.",
      "Search these sample entries offline.",
      ["Lake", "Exam"],
      [
        "Found “Lake camp” in Travel · Chapter 2",
        "Found “Exam schedule” in University · Chapter 4",
      ],
    ],
    [
      "Vault",
      "Kotlin modules connect Android biometrics and the autofill service. Vault data uses AES-256-GCM, with secure screen protection and backup options.",
      "Explore a vault feature.",
      ["Autofill", "Backup"],
      [
        "After authentication, the native service supplies a saved entry.",
        "Export a ZIP or use Google Drive.",
      ],
    ],
  ],
  [
    [
      "Quiz engine",
      "This platform is in development. The planned question pipeline uses Groq to generate rounds.",
      "Warm-up round · Which transport can Socket.io use?",
      ["WebSocket", "SMTP"],
      [
        "Correct. A persistent connection lets players see the same live state.",
        "SMTP handles mail. Try WebSocket.",
      ],
    ],
    [
      "Bracket stage",
      "Live tournament state moves through Socket.io events. An ELO rating system compares performance against opponent strength.",
      "Start a single-elimination bracket.",
      ["8 players", "16 players"],
      [
        "Quarterfinals → Semifinals → Final · 7 matches",
        "Round of 16 → Quarterfinals → Semifinals → Final · 15 matches",
      ],
    ],
    [
      "Team lobby",
      "The rollout includes institution dashboards, subscriptions, usage quotas and encrypted direct messaging.",
      "Preview a role.",
      ["Player", "Organizer"],
      [
        "Join a bracket and follow your rating.",
        "Manage tournament access for your institution.",
      ],
    ],
  ],
  [
    [
      "Semantic search",
      "CortexHire is in development. Its ranking design combines vector similarity and four capability dimensions, with a target scale of 500,000 profiles.",
      "Which sample best demonstrates API skills?",
      ["Repeated keywords", "A deployed service"],
      [
        "A keyword list lacks evidence of delivery.",
        "A working service gives the evaluator concrete evidence to examine.",
      ],
    ],
    [
      "Agent lab",
      "Five agents are planned for the evaluation pipeline. FastAPI serves the application and Qdrant supports vector search.",
      "Trace a pipeline stage.",
      ["Retrieval", "Evaluation"],
      [
        "Look for semantically related experience in the vector index.",
        "Compare supporting evidence across capability dimensions.",
      ],
    ],
    [
      "Interview",
      "A stateful interview agent adapts its follow-up to the previous answer. The design also includes Gemini Vision for live analysis.",
      "Choose a sample topic for a follow-up.",
      ["Android", "Databases"],
      [
        "How would you handle conflicting edits after a device reconnects?",
        "What would you measure before adding an index?",
      ],
    ],
  ],
];
export function showPanel(target, index) {
  const el = document.querySelector("#details");
  if (target.kind === "campus") {
    el.innerHTML =
      '<small>Education · Kanpur, India</small><h2>UIET · CSJMU</h2><p>I’m pursuing a B.Tech in Computer Science at the University Institute of Engineering and Technology, Chhatrapati Shahu Ji Maharaj University. I expect to graduate in 2028.</p><a href="/resume.pdf" target="_blank" rel="noopener">Read my résumé ↗</a>';
  } else if (target.kind === "about") {
    el.innerHTML =
      '<small>Central plaza · Bronze collection</small><h2>Four pioneers</h2><p id="pioneerInfo" aria-live="polite"></p><details><summary>About Maurya Aman Satyendra</summary><p>I build full-stack products, Android apps and AI systems. I’m studying computer science at UIET, CSJMU, with graduation expected in 2028.</p><p>I manage web development at SKP Sainik Public School and technical operations at MS Security. I also led design for two national Robo Rumble championships.</p><p>UP Uprise Special Prize · CSJMIF Ideathon, third place</p><a href="https://github.com/infinity-me" target="_blank">GitHub ↗</a> &nbsp; <a href="https://www.linkedin.com/in/maurya-aman-satyendra/" target="_blank">LinkedIn ↗</a></details>';
  } else {
    const [title, type, description, stack, url] = projects[index],
      item = exhibits[index][target.n];
    el.innerHTML =
      "<small>" +
      title +
      " / " +
      type +
      "</small><h2>" +
      (item ? item[0] : title) +
      "</h2><p>" +
      (item ? item[1] : description) +
      "</p>" +
      (item
        ? '<div class="demo"><small>Interactive example</small><p>' +
          item[2] +
          "</p>" +
          item[3].map((a) => "<button>" + a + "</button>").join("") +
          '<p aria-live="polite" id="result"></p></div>'
        : "<p>" + stack + "</p>") +
      '<a target="_blank" rel="noopener" href="' +
      url +
      '">' +
      "Visit project ↗</a>" +
      (projects[index][5]
        ? ' &nbsp; <a target="_blank" rel="noopener" href="' +
          projects[index][5][1] +
          '">' +
          projects[index][5][0] +
          " ↗</a>"
        : "");
    if (item)
      el.querySelectorAll("button").forEach(
        (button, i) =>
          (button.onclick = () => {
            el.querySelector("#result").textContent = item[4][i];
            if (index === 4 && target.n === 0)
              el.querySelector(".demo").style.background = [
                "#42325a",
                "#1b5148",
                "#75451f",
              ][i];
          }),
      );
  }
  document.querySelector("#panel").showModal();
}
