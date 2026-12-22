/**
 * The first RAS Insights articles. They're copied into storage the first time
 * the blog is read (see src/lib/blog-api.ts) and are edited in /admin › Blog
 * from then on — changing them here does not overwrite an edited copy.
 *
 * Every company fact is from the RAS Capability Statement (./company.ts). No
 * client names, contract values or invented quotes.
 */
import { DEFAULT_AUTHOR, type BlogPost } from "./blog";

const emergency: BlogPost = {
  id: "seed-emergency-first-24-hours",
  slug: "facility-emergency-response-first-24-hours",
  title: "Facility Emergency Response: A Playbook for the First 24 Hours",
  dek: "When a main breaks, a pump station fails or a storm floods a plant, the first day decides what the event will cost. Here’s how prepared facility leaders run it—hour by hour.",
  excerpt:
    "The first 24 hours of a facility emergency decide the cost, the downtime and the safety outcome. An hour-by-hour playbook for facility and operations leaders.",
  category: "emergency-response",
  tags: [
    "Emergency response",
    "Business continuity",
    "Disaster recovery",
    "Critical infrastructure",
    "Safety",
  ],
  cover: {
    src: "/images/field/bypass-pump-night.jpg",
    alt: "Emergency bypass pump running at night during an RAS utility response",
    caption: "Temporary bypass pumping keeps flow moving while the permanent repair is planned.",
    focus: "50% 55%",
  },
  author: { ...DEFAULT_AUTHOR },
  body: `Every facility emergency follows the same arc. Something fails, people scramble, and the decisions made in the first few hours set the cost of everything that follows. Effective facility emergency response isn’t about heroics at 2 a.m. It’s about having a plan, the right partner on speed dial and a clear sequence everyone already understands.

This playbook breaks the first 24 hours into four phases. It draws on more than 17 years of RAS crews responding to water main breaks, pump station failures, flooding, spills and structural damage in active facilities across the country.

:::takeaways Key takeaways
- The first hour is about people and isolation, not repairs. Stabilize, then call one accountable partner.
- Temporary systems—bypass pumping, containment and temporary power—restore function while the permanent fix is engineered.
- Documentation from hour one protects insurance claims, regulatory reporting and the after-action review.
- The best time to choose a 24/7 response partner is before the emergency, with a site walk and pre-agreed rates.
:::

## Why the first 24 hours decide the outcome

Damage compounds. Water spreads, contaminated material migrates and a stalled line idles every shift that depends on it. A one-hour delay at the start often becomes a one-week delay at the end.

The organizations that recover fastest share three habits. They isolate the problem quickly, they mobilize one capable team instead of five disconnected vendors, and they restore critical function before they start the permanent repair.

![RAS crew performing night utility work with a crane truck](/images/field/night-utility-work.jpg "Night work is routine in emergency response: the event sets the schedule, not the calendar.")

## Hour 0–1: Stabilize, protect people and make one call

The first hour belongs to life safety and isolation. Resist the urge to start fixing things until the area is controlled.

- [ ] Account for everyone and clear the affected area.
- [ ] Isolate the source: shut valves, de-energize equipment and stop the process feeding the failure.
- [ ] Set a perimeter and keep unprotected people out of hazardous atmospheres or confined spaces.
- [ ] Notify your internal chain of command and any required regulators.
- [ ] Call your emergency response partner with the location, what failed and what is at risk.

:::warning Don’t send untrained staff into a hazard
Flooded vaults, sewer wet wells and damaged tanks can hold toxic or oxygen-deficient air. Entry into a permit-required confined space requires trained entrants, an attendant, atmospheric monitoring and a rescue plan under OSHA’s confined space standards.
:::

## Hours 1–4: Assess, contain and mobilize

Once the scene is stable, the response team performs a structured assessment. What failed, why, and what will fail next if nothing changes? The answers drive a short, written action plan with clear owners.

Containment comes first. That might mean berms and absorbent booms for a spill, vacuum trucks for standing water or shoring for damaged structures. Containment limits environmental exposure and keeps the event from growing while equipment arrives.

Mobilization should happen in parallel, not after the assessment is finished. Experienced responders stage pumps, hoses, generators, lighting and materials while the scope is still being confirmed. RAS teams are built for this kind of [emergency response](/capabilities/emergency-response): crews, equipment and materials move together under one coordinator.

## Hours 4–12: Restore critical function with temporary systems

The goal of this phase is not the permanent repair. It is getting the operation working again—safely—so the permanent solution can be engineered correctly instead of rushed.

Common temporary measures include:

- Bypass pumping around a failed pump station, force main or gravity line.
- Temporary power and lighting for critical loads and night operations.
- Temporary containment, tanks or treatment for contaminated water.
- Shoring, barricades and traffic control to reopen access routes.
- Hazardous material handling by HAZWOPER-trained crews.

For water and wastewater systems, bypass pumping is often the single most important decision of the day. A properly sized bypass keeps flow moving, prevents overflows and buys time for a clean repair. RAS self-performs this work on [water, wastewater and stormwater systems](/capabilities/stormwater-water-systems), so one team owns both the temporary system and the permanent fix.

[[cta]]

## Hours 12–24: Document, communicate and plan the permanent repair

By the second half of the first day, the emergency should be under control. Now the work shifts to documentation and planning.

Photograph everything before, during and after. Keep a timestamped log of decisions, crews, equipment and materials. These records support insurance claims, regulatory reports and cost recovery. They are also the backbone of an honest after-action review.

Communicate on a fixed rhythm. A short written update every few hours, sent to the same distribution list, prevents rumors and keeps leadership focused. Include what happened, what is stable, what is next and what decisions you need from them.

Finally, scope the permanent repair. Root cause matters here. Replacing a failed pump without understanding why it failed often guarantees a second emergency.

> Understand the mission. Remove obstacles. Execute with precision. Deliver results.
> — The RAS operating principle

## Build your facility emergency response plan before you need it

The best emergency responses look calm because the hard decisions were made months earlier. A practical facility emergency response plan answers a few questions in advance.

| What to prepare | Why it matters |
|---|---|
| Shutoff locations and as-built drawings | Isolation in minutes, not hours |
| A 24/7 call list with one primary partner | One call mobilizes crews, equipment and materials |
| Pre-agreed rates and a master service agreement | No procurement delays during the event |
| Site walk with your response partner | Responders arrive knowing access, hazards and critical loads |
| Confined space and rescue plans | Safe entry into vaults, tanks and wet wells |
| A communication template | Consistent updates to leadership, staff and regulators |

Review the plan every year and after every event. Facilities change, staff turn over and phone numbers go stale. Plans don’t fail because they were wrong; they fail because they were old.

![RAS environmental crew and vacuum trucks working at night](/images/ras/environment-crew.jpg "Vacuum trucks, crews and lighting staged together for an overnight response.")

## What to look for in a 24/7 response partner

Many vendors advertise emergency service. Fewer can deliver it at 3 a.m. on a holiday weekend. When you evaluate a partner, ask for specifics.

1. **A live 24/7/365 line.** You should reach a person who can dispatch, not a voicemail box.
2. **Self-performed, multi-trade crews.** Each hand-off between subcontractors adds hours.
3. **Equipment they control.** Pumps, vacuum trucks, generators and containment that are owned or pre-arranged.
4. **Safety credentials that match your hazards.** OSHA 10 and 30, HAZWOPER 40, confined space and CPR / First Aid AED training.
5. **Experience in active facilities.** Responders must work around live operations, not shut them down.
6. **A single point of accountability.** One coordinator owns the response from first call to closeout.

RAS also brings trained [confined-space rescue](/divisions/safety) capability, which matters whenever an emergency involves vaults, tanks or below-grade structures.

:::stats
24/7/365 | Emergency response & support
17+ | Years of proven performance
Nationwide | Deployment capability
:::

## Preparedness is a competitive advantage

An emergency tests your systems, your people and your partners at the same time. Facilities that plan ahead protect their workers, their operations and their reputation. The ones that don’t pay for the difference in downtime.

If you want a second set of eyes on your plan, or a partner who will walk your site before something fails, [talk to our team](/contact). In an active emergency, call our 24/7 line at (855) 218-0440.
`,
  faqs: [
    {
      question: "What should a facility do in the first hour of an emergency?",
      answer:
        "Protect people first: account for everyone, isolate the source by shutting valves or de-energizing equipment, set a perimeter and keep untrained staff out of hazardous or confined spaces. Then make one call to your emergency response partner with the location, what failed and what is at risk.",
    },
    {
      question: "Does RAS respond to emergencies 24/7?",
      answer:
        "Yes. RAS provides 24/7/365 emergency response and support nationwide. Call (855) 218-0440 to reach a response coordinator who can mobilize crews, equipment and materials.",
    },
    {
      question: "What is bypass pumping and when is it needed?",
      answer:
        "Bypass pumping routes water or wastewater around a failed pump station, force main or pipeline using temporary pumps and hoses. It keeps flow moving, prevents overflows and gives time to engineer and complete a permanent repair safely.",
    },
    {
      question: "How can we prepare before an emergency happens?",
      answer:
        "Document shutoff locations and as-built drawings, keep a current 24/7 call list, put a master service agreement with pre-agreed rates in place, walk the site with your response partner and review confined space and communication plans every year.",
    },
  ],
  related: [
    "/capabilities/emergency-response",
    "/capabilities/stormwater-water-systems",
    "/divisions/safety",
  ],
  cta: {
    variant: "emergency",
    headline: "Facing an emergency right now?",
    text: "Our 24/7/365 line reaches a live response coordinator who can mobilize crews, equipment and materials—day or night.",
  },
  seo: {
    title: "Facility Emergency Response: The First 24 Hours | RAS",
    description:
      "A practical facility emergency response playbook: what to do in the first hour, how to contain and restore operations, and how to choose a 24/7 partner.",
    keyword: "facility emergency response",
  },
  status: "published",
  publishAt: "2026-12-07T16:00:00.000Z",
  featured: false,
  createdAt: "2026-12-07T16:00:00.000Z",
  updatedAt: "2026-12-07T16:00:00.000Z",
};

const federal: BlogPost = {
  id: "seed-federal-contractor-checklist",
  slug: "how-to-choose-a-federal-facilities-contractor",
  title: "How to Choose a Federal Facilities Contractor: A Contracting Officer’s Checklist",
  dek: "Registrations, cybersecurity, safety credentials and the ability to self-perform in an active installation. What to verify before award—and why each item matters.",
  excerpt:
    "A practical checklist for contracting officers and prime contractors: the registrations, credentials and execution capabilities to verify before awarding federal facilities work.",
  category: "government",
  tags: [
    "Federal contracting",
    "Government contracting",
    "CMMC",
    "SAM registration",
    "Military installations",
    "Safety",
  ],
  cover: {
    src: "/images/field/site-briefing-team.jpg",
    alt: "RAS supervisors in a site briefing before work at an active facility",
    caption:
      "Pre-task briefings align every crew member with the site’s security, safety and schedule requirements.",
    focus: "50% 40%",
  },
  author: { ...DEFAULT_AUTHOR },
  body: `Choosing a federal facilities contractor is a risk decision. The work happens inside active installations, often next to mission-critical operations, under security rules and on schedules that don’t move. A contractor who looks qualified on paper but can’t mobilize, self-perform or keep people safe becomes the agency’s problem.

This checklist reflects what contracting officers, contracting officer’s representatives and prime contractors verify before award. It is organized from the basics that are easy to check online to the execution capabilities that separate reliable partners from the rest.

:::takeaways Key takeaways
- Verify the basics first: an active SAM registration, UEI and CAGE code.
- For DoD work, confirm cybersecurity posture: CMMC level, SPRS status and NIST SP 800-171 planning.
- Match safety credentials to the hazards on your site, not to a generic list.
- Self-performance, rapid mobilization and a single point of accountability predict on-time delivery.
:::

## Start with the registrations anyone can verify

These items take minutes to confirm and eliminate a surprising number of risks. Every federal facilities contractor should be able to provide them on request.

| Registration | What it confirms | Where to verify |
|---|---|---|
| SAM registration | The company is eligible to receive federal awards | SAM.gov entity search |
| UEI | The government’s unique entity identifier, which replaced the DUNS number in 2022 | SAM.gov |
| CAGE code | A facility identifier used across DoD and civilian agencies | SAM.gov or the CAGE program |
| PIEE registration | Access to DoD’s procurement and invoicing environment | The contractor’s PIEE account |
| SPRS | Supplier risk and cybersecurity assessment records for DoD | Through the SPRS application |

SAM registrations must be renewed every year, so check the expiration date as well as the status. A lapsed registration can delay award or payment.

For reference, Right Angle Solutions maintains an active SAM registration (UEI TZGZZKMX8T44, CAGE 6BTA7) and is registered in PIEE and SPRS.

## Confirm cybersecurity readiness for defense work

The Department of Defense is phasing Cybersecurity Maturity Model Certification (CMMC) requirements into its contracts. Even a facilities contract can involve Federal Contract Information (FCI): drawings, schedules, site access lists and correspondence.

CMMC Level 1 covers the basic safeguarding of FCI, based on the requirements in FAR 52.204-21. It is confirmed through an annual self-assessment and affirmation recorded in SPRS. Contracts that involve Controlled Unclassified Information require more: protections aligned to NIST SP 800-171, and a higher CMMC level.

Ask each offeror three questions. What CMMC level do you meet today? Is your assessment current in SPRS? What is your plan for NIST SP 800-171? RAS meets CMMC Level 1 and is actively planning for NIST 800-171 compliance.

## Match safety credentials to your site’s real hazards

A generic safety manual tells you very little. Instead, list the hazards on your installation and confirm the contractor’s crews are trained for each one.

- [x] **OSHA 10 and 30** for field workers and supervisors.
- [x] **HAZWOPER 40** where hazardous waste, spills or contaminated sites are possible.
- [x] **Confined space** training for vaults, tanks, wet wells and utility tunnels.
- [x] **TWIC credentials** for ports and other secure maritime facilities.
- [x] **CPR / First Aid AED** coverage on every crew.
- [x] **FEMA incident management training** for emergency and disaster support.

Then ask for evidence of how safety is managed day to day: pre-task briefings, stop-work authority and incident reporting. Strong programs make these routine, not exceptional.

![RAS safety and environmental team on an active site](/images/ras/safety-environmental-team.jpg "Certified crews matched to site hazards: the most reliable predictor of a safe project.")

## Judge a federal facilities contractor on execution

Registrations prove a contractor can be awarded work. Execution capabilities predict whether the work will be finished on time, safely and without constant oversight.

1. **Self-performance across trades.** Contractors who self-perform core work control quality and schedule. Every subcontractor hand-off is a new risk.
2. **Rapid mobilization.** Can they put labor, equipment and materials on site within days—or hours for emergencies?
3. **Active-facility experience.** Working inside an operating installation requires coordination, escorts, outages and phasing that new contractors underestimate.
4. **A single point of accountability.** One project lead who owns communication, safety, schedule and quality.
5. **Program management for multi-site work.** Standardized reporting and [program management](/capabilities/program-project-management) across locations keep portfolios consistent.
6. **Reach.** Nationwide coverage and, where required, [OCONUS and expeditionary support](/capabilities/expeditionary-oconus-support).

[[cta]]

## Plan for installation access from day one

Access is where many federal projects lose their first weeks. Badging, background checks, vehicle passes and escort requirements all take time, and every installation handles them differently.

Ask how the contractor prepares crews for access before mobilization. Experienced teams submit personnel information early, keep credentials current and know which tasks require escorts. They also plan deliveries around gate schedules and inspection procedures.

The same discipline applies on site. Staging areas, laydown yards and work zones must respect security boundaries and the mission happening next door. A contractor who treats access as part of the schedule, not an afterthought, protects your timeline.

![RAS supervisors reviewing site plans before mobilization](/images/field/site-plan-review.jpg "Access, staging and laydown are planned before the first crew arrives.")

## Check past performance the right way

Past performance questionnaires and CPARS records are valuable, but relevance matters more than volume. Look for work of similar scope, in similar environments, under similar constraints.

Ask references specific questions. How did the contractor handle an unplanned outage? How quickly did they respond to a schedule change? Did their supervisors communicate problems early? The answers reveal more than any rating.

Longevity is also a signal. Long client relationships suggest a contractor who keeps its promises. RAS has more than 17 years of proven performance, including more than 13 years with its longest-standing client.

## Understand small business and supplier diversity value

Prime contractors on federal work often have subcontracting goals for small and diverse businesses. A certified diverse subcontractor with the right capabilities helps primes meet those goals without compromising performance.

Right Angle Solutions is an NMSDC-certified Minority Business Enterprise (MBE). For primes, that means a capable, contract-ready partner who also supports supplier diversity objectives.

## A pre-award checklist you can copy

- [ ] Active SAM registration, with the UEI and CAGE code confirmed.
- [ ] PIEE and SPRS registration for DoD work.
- [ ] CMMC level that matches the information involved.
- [ ] Safety credentials matched to every site hazard.
- [ ] Evidence of self-performance in the core trades.
- [ ] A mobilization plan with named equipment and crews.
- [ ] Relevant past performance in active facilities.
- [ ] One named point of accountability for the project.

## The bottom line for contracting teams

The best federal facilities contractor is the one who reduces risk for the mission. Verify eligibility quickly, then spend your time on execution: self-performance, mobilization, safety and accountability.

If you are planning a requirement or building a team for an upcoming solicitation, our government contracting point of contact can share capability details, credentials and past performance. Learn more about our work for [federal agencies and military installations](/markets/federal-defense), or [contact our team](/contact).
`,
  faqs: [
    {
      question: "What registrations should a federal facilities contractor have?",
      answer:
        "At a minimum, an active SAM registration with a UEI and CAGE code. For Department of Defense work, contractors should also be registered in PIEE and SPRS and meet the CMMC level the contract requires.",
    },
    {
      question: "What is CMMC Level 1?",
      answer:
        "CMMC Level 1 covers the basic safeguarding of Federal Contract Information, based on the requirements in FAR 52.204-21. Contractors confirm it through an annual self-assessment and affirmation recorded in SPRS.",
    },
    {
      question: "Is Right Angle Solutions registered for federal contracts?",
      answer:
        "Yes. RAS maintains an active SAM registration (UEI TZGZZKMX8T44, CAGE 6BTA7), is registered in PIEE and SPRS, meets CMMC Level 1 and is planning for NIST 800-171 compliance.",
    },
    {
      question: "Can RAS support prime contractors as a subcontractor?",
      answer:
        "Yes. RAS is an NMSDC-certified Minority Business Enterprise that self-performs construction, operations and maintenance, emergency response and infrastructure work, and supports primes nationwide and OCONUS.",
    },
  ],
  related: [
    "/markets/federal-defense",
    "/capabilities/program-project-management",
    "/capabilities/expeditionary-oconus-support",
  ],
  cta: {
    variant: "federal",
    headline: "Contracting officers and primes: let’s connect.",
    text: "RAS is SAM-registered and contract-ready, with certified crews and the registrations federal work requires.",
  },
  seo: {
    title: "How to Choose a Federal Facilities Contractor | RAS",
    description:
      "A checklist for choosing a federal facilities contractor: SAM, UEI and CAGE, CMMC and SPRS, safety credentials, self-performance and mobilization.",
    keyword: "federal facilities contractor",
  },
  status: "published",
  publishAt: "2026-12-14T16:00:00.000Z",
  featured: false,
  createdAt: "2026-12-14T16:00:00.000Z",
  updatedAt: "2026-12-14T16:00:00.000Z",
};

const water: BlogPost = {
  id: "seed-wastewater-upgrades-without-downtime",
  slug: "wastewater-treatment-plant-upgrades-without-downtime",
  title: "Wastewater Treatment Plant Upgrades Without Downtime: How to Keep Water Moving",
  dek: "Plants can’t stop treating while they’re rebuilt. How utilities and industrial owners replace pumps, membranes and process equipment in a live plant—safely and on schedule.",
  excerpt:
    "How to plan wastewater treatment plant upgrades in a live facility: phasing, bypass pumping, crane lifts, confined space safety and commissioning without interrupting service.",
  category: "water-infrastructure",
  tags: [
    "Wastewater",
    "Water treatment",
    "Pump stations",
    "Critical infrastructure",
    "Shutdown planning",
  ],
  cover: {
    src: "/images/field/treatment-plant-crane-lift.jpg",
    alt: "Crane lift of new process equipment at an operating water treatment plant",
    caption: "Heavy lifts are planned around plant operations, flows and staff movement.",
    focus: "50% 45%",
  },
  author: { ...DEFAULT_AUTHOR },
  body: `A treatment plant is never really closed. Flow arrives every hour of every day, and permits don’t pause for construction. That makes wastewater treatment plant upgrades some of the most demanding projects in infrastructure: the plant has to keep working while it is rebuilt around its operators.

Done well, an upgrade is almost invisible to the community it serves. Done poorly, it risks permit violations, overflows and emergency repairs. The difference is planning, sequencing and a contractor who understands how a live plant behaves.

:::takeaways Key takeaways
- Plan every task around flow: use low-flow windows, redundancy and temporary bypass capacity.
- Write a method of procedure for each tie-in and shutdown, and walk it with plant operators.
- Treat confined spaces, heavy lifts and energized equipment as planned critical tasks.
- Commission in stages, so each new unit proves itself before the old one is retired.
:::

## Why wastewater treatment plant upgrades are different

On a typical construction site, the contractor controls the area. In an operating plant, the operators do. Every outage, valve change and lift affects treatment performance, and the plant’s discharge permit still applies throughout construction.

That changes how work is planned. Schedules are built around diurnal flow patterns, storm forecasts and redundancy, not just crew availability. The question is never only “how long will this take?” but “what does the plant need to keep running while we do it?”

Upgrades also tend to touch aging equipment. Valves that haven’t moved in years may not seal. Drawings may not match what is in the ground. Good contractors plan for that uncertainty instead of discovering it during a shutdown.

## Start with the plant’s operating constraints

Before design is finalized, sit down with operations. Map the constraints that will shape every phase of the work:

- Minimum treatment capacity that must stay online at all times.
- Daily low-flow windows, typically overnight, when tie-ins are safest.
- Redundant units that can be taken out of service, and for how long.
- Storm season and wet-weather flows that could overwhelm reduced capacity.
- Chemical deliveries, sludge hauling and other traffic that shares access roads.
- Permit conditions and reporting requirements for any planned bypass.

These constraints become the backbone of the phasing plan. They also set realistic expectations with stakeholders before anyone mobilizes.

![Technician installing a membrane cassette at a treatment plant](/images/field/membrane-cassette.jpg "Membrane replacement is sequenced train by train so treatment capacity never drops below the plant’s minimum.")

## Sequence the work so capacity never drops

Most successful upgrades follow a simple principle: never remove capacity until replacement capacity is proven. In practice, that means working one process train, one pump or one basin at a time.

1. **Prepare the replacement.** Stage equipment, pre-fabricate piping and complete everything possible before the outage.
2. **Isolate one unit.** Take a single redundant unit out of service while the rest of the plant carries the load.
3. **Install and connect.** Complete the work and tie-ins during the planned window.
4. **Test and commission.** Prove the new unit under real flow before moving on.
5. **Repeat.** Move to the next unit only after the last one is accepted.

Where no redundancy exists, temporary capacity fills the gap. Bypass pumping, temporary tanks and portable treatment can carry flow around a unit while it is rebuilt. RAS self-performs this kind of work on [wastewater systems](/capabilities/stormwater-water-systems), from pump stations and force mains to membranes and process piping.

## Write a method of procedure for every tie-in

The riskiest moments in any plant upgrade are tie-ins and shutdowns. A written method of procedure (MOP) turns a risky hour into a rehearsed one.

A strong MOP covers:

- The exact sequence of valve operations, lockouts and confirmations.
- Who does each step, and who has authority to stop the work.
- Expected flow and level conditions, with clear abort criteria.
- Temporary pumping in place and tested before isolation.
- Rollback steps if a valve fails to seal or a connection leaks.
- Communication checkpoints with the control room.

Walk the MOP with operators before the shutdown. They know the plant’s quirks: the valve that sticks, the level sensor that drifts, the pump that trips on restart.

[[cta]]

## Treat lifts, confined spaces and energized work as critical tasks

Plant upgrades routinely combine three of the highest-risk activities in construction. Each one deserves a dedicated plan.

**Heavy lifts.** Cranes setting membranes, pumps or blowers must work around tanks, pipe racks and staff movement. Lift plans should include ground conditions, swing radius, exclusion zones and timing that avoids shift changes.

**Confined spaces.** Wet wells, digesters, vaults and basins can hold toxic or oxygen-deficient air. Entry requires permits, continuous atmospheric monitoring, trained attendants and a rescue plan. RAS crews are trained for [confined-space entry and rescue](/divisions/safety).

**Energized equipment.** Electrical isolation must be verified, not assumed. Lockout and tagout should be coordinated with plant electricians and documented in the MOP.

![RAS crew installing a pump at a treatment facility](/images/field/pump-install-crew.jpg "Pump installation in a live plant: rigging, alignment and lockout are planned together.")

## Commission in stages, not at the end

Waiting until the end of a project to commission everything concentrates risk. Staged commissioning proves each unit as it is completed, while the old equipment is still available as backup.

For each unit, confirm mechanical performance, controls integration, alarms and treatment results under real flow. Train operators on the new equipment before the old unit is retired. Then update drawings, O&M manuals and spare parts lists so the plant team can maintain what was built.

A good contractor stays engaged after startup. Early [operations and maintenance](/capabilities/operations-maintenance) support catches adjustment issues before they become failures.

## What to look for in a plant upgrade contractor

The best partners for live-plant work share a few traits:

- Self-performance across mechanical, piping, electrical coordination and civil work.
- Experience with bypass pumping and temporary treatment.
- Certified crews for confined space, HAZWOPER and OSHA safety requirements.
- A single project lead who coordinates directly with plant operations.
- 24/7 emergency capability in case a tie-in doesn’t go to plan.

These are the capabilities that keep water moving while the plant is rebuilt. They also make RAS a long-term partner for agencies managing [critical infrastructure](/markets/infrastructure).

:::stats
24/7/365 | Emergency response & support
17+ | Years of proven performance
Nationwide | Deployment capability
:::

## Keep the plant running, and the community never notices

The measure of a successful plant upgrade is simple: treatment never stopped, permits were met and operators gained a better facility. That outcome comes from planning around flow, rehearsing every shutdown and choosing a team that has done it before.

Planning an upgrade, rehabilitation or equipment replacement? [Tell us about your plant](/contact) and a project lead will walk through phasing options with your operations team.
`,
  faqs: [
    {
      question: "Can a wastewater treatment plant be upgraded without shutting it down?",
      answer:
        "Yes. Most upgrades are phased one process train, pump or basin at a time so the rest of the plant carries the flow. Where there is no redundancy, temporary bypass pumping, tanks or portable treatment provide capacity while a unit is rebuilt.",
    },
    {
      question: "What is a method of procedure (MOP)?",
      answer:
        "A method of procedure is a written, step-by-step plan for a shutdown or tie-in. It covers valve operations, lockouts, responsibilities, abort criteria, temporary pumping and rollback steps, and it is reviewed with plant operators before the work.",
    },
    {
      question: "When is the best time to perform tie-ins at a treatment plant?",
      answer:
        "Usually during the plant’s daily low-flow window, which is typically overnight, and outside storm season. The timing depends on the plant’s flow patterns, redundancy and permit conditions.",
    },
    {
      question: "Does RAS work on water and wastewater plants?",
      answer:
        "Yes. RAS self-performs water, wastewater and stormwater work, including pump stations, membranes, process piping, bypass pumping and confined space entry, with 24/7/365 emergency support nationwide.",
    },
  ],
  related: [
    "/capabilities/stormwater-water-systems",
    "/markets/infrastructure",
    "/capabilities/operations-maintenance",
  ],
  cta: {
    variant: "service",
    headline: "Planning a plant upgrade?",
    text: "Share your scope, schedule and operating constraints. A project lead will walk through phasing options with your team.",
  },
  seo: {
    title: "Wastewater Treatment Plant Upgrades Without Downtime",
    description:
      "How to plan wastewater treatment plant upgrades in a live facility: phasing, bypass pumping, safe tie-ins, heavy lifts and staged commissioning.",
    keyword: "wastewater treatment plant upgrades",
  },
  status: "published",
  publishAt: "2026-12-21T16:00:00.000Z",
  featured: true,
  createdAt: "2026-12-21T16:00:00.000Z",
  updatedAt: "2026-12-21T16:00:00.000Z",
};

/** Newest first. */
export const seedPosts: BlogPost[] = [water, federal, emergency];
