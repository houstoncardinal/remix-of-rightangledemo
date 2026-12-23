import { describe, expect, it } from "vitest";

import { describeEdit, editLink, pageNameFrom } from "./site-review";

const base = { images: [], heading: "", text: "", element: "text", section: "" };

describe("edit descriptions", () => {
  it("names the page from its title", () => {
    expect(pageNameFrom("Capabilities | Right Angle Solutions", "/capabilities")).toBe(
      "Capabilities",
    );
    expect(pageNameFrom("Right Angle Solutions", "/")).toBe("Home");
    expect(pageNameFrom("", "/about-us")).toBe("/about-us");
  });

  it("writes a task line and breadcrumb", () => {
    const result = describeEdit(
      "change",
      {
        ...base,
        pageTitle: "Careers | RAS",
        section: "Open positions",
        element: "heading",
        text: "Join our crew",
      },
      "/careers",
    );
    expect(result.summary).toBe(
      "Change the heading “Join our crew” in the “Open positions” section of the Careers page.",
    );
    expect(result.where).toBe("Careers › Open positions › Heading");
  });

  it("skips a section that only repeats the text, and flags site-wide areas", () => {
    expect(
      describeEdit(
        "remove",
        { ...base, pageTitle: "Contact | RAS", section: "Talk to us.", text: "Talk to us" },
        "/contact",
      ).summary,
    ).toBe("Remove the text “Talk to us” of the Contact page.");
    expect(
      describeEdit(
        "fact",
        { ...base, pageTitle: "Home | RAS", section: "Site footer", text: "Office (951)" },
        "/",
      ),
    ).toEqual({
      summary: "Correct the text “Office (951)” in the site footer (every page).",
      where: "Every page › Site footer › Text",
    });
  });

  it("uses an image's alt text and links to the edit", () => {
    expect(
      describeEdit(
        "question",
        {
          ...base,
          pageTitle: "About | RAS",
          element: "image",
          images: [{ src: "/a.jpg", alt: "Crew at sunrise" }],
        },
        "/about-us",
      ).summary,
    ).toBe("Answer a question about the image “Crew at sunrise” of the About page.");
    expect(editLink({ path: "/careers", number: 7 })).toBe("/careers?review&edit=7");
  });
});
